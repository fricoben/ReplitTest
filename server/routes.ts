import type { Express } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertUserSchema, type User } from "@shared/schema";

// Initialize Stripe from javascript_stripe blueprint
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-11-20.acacia",
});

export async function registerRoutes(app: Express): Promise<Server> {
  const { hashPassword } = setupAuth(app);

  // Auth routes
  app.post("/api/auth/signup", async (req, res, next) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.issues });
      }

      const { username, email, password } = result.data;

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        username,
        email,
        password: hashedPassword,
      });

      // Auto-login after signup
      req.login(user, (err) => {
        if (err) {
          return next(err);
        }
        const { password: _, ...userWithoutPassword } = user;
        return res.json(userWithoutPassword);
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: Express.User, info: any) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Login failed" });
      }
      req.login(user, (err) => {
        if (err) {
          return next(err);
        }
        return res.json(user);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (req.isAuthenticated()) {
      return res.json(req.user);
    }
    res.status(401).json({ message: "Not authenticated" });
  });

  // Stripe subscription route from javascript_stripe blueprint
  app.post('/api/get-or-create-subscription', async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    let user = req.user;

    // If user already has a subscription, retrieve it and sync status
    if (user.stripeSubscriptionId) {
      try {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        
        // Sync subscription status with Stripe
        if (subscription.status !== user.subscriptionStatus) {
          await storage.updateSubscriptionStatus(user.id, subscription.status);
        }
        
        const invoice = await stripe.invoices.retrieve(subscription.latest_invoice as string);
        
        res.send({
          subscriptionId: subscription.id,
          clientSecret: (invoice.payment_intent as any)?.client_secret,
        });
        return;
      } catch (error) {
        // If subscription not found, create a new one
      }
    }
    
    if (!user.email) {
      throw new Error('No user email on file');
    }

    try {
      // Create or retrieve Stripe customer
      let customer;
      if (user.stripeCustomerId) {
        customer = await stripe.customers.retrieve(user.stripeCustomerId);
      } else {
        customer = await stripe.customers.create({
          email: user.email,
          name: user.username,
        });
      }

      // Create subscription - $49/month price
      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{
          price_data: {
            currency: 'usd',
            unit_amount: 4900, // $49 in cents
            recurring: {
              interval: 'month',
            },
            product_data: {
              name: 'Elite Stock Picks Premium',
              description: 'Monthly subscription to premium stock picks and analysis',
            },
          } as any,
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      // Update user with Stripe info (status will be set by webhook when payment succeeds)
      await storage.updateUserStripeInfo(user.id, customer.id, subscription.id);
  
      const invoice = subscription.latest_invoice as any;
      res.send({
        subscriptionId: subscription.id,
        clientSecret: invoice.payment_intent.client_secret,
      });
    } catch (error: any) {
      return res.status(400).send({ error: { message: error.message } });
    }
  });

  // Stripe webhook for subscription events
  app.post('/api/stripe/webhook', async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    
    if (!sig) {
      return res.status(400).send({ error: { message: 'Missing stripe-signature header' } });
    }

    try {
      // In production, verify the webhook signature with your webhook secret
      // const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
      
      // For now, we'll trust the event (not recommended for production)
      const event = req.body;

      // Handle subscription events
      if (event.type === 'customer.subscription.updated' || 
          event.type === 'customer.subscription.created' ||
          event.type === 'invoice.payment_succeeded') {
        const subscription = event.type === 'invoice.payment_succeeded' 
          ? await stripe.subscriptions.retrieve(event.data.object.subscription as string)
          : event.data.object;
        
        // Find user by subscription ID
        const user = await storage.getUserByStripeSubscription(subscription.id);
        
        if (user) {
          await storage.updateSubscriptionStatus(user.id, subscription.status);
        }
      }

      res.json({ received: true });
    } catch (error: any) {
      res.status(400).send({ error: { message: error.message } });
    }
  });

  // Portfolio data routes
  app.get("/api/portfolio", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // Check if user has active subscription
    if (req.user.subscriptionStatus !== 'active') {
      return res.status(403).json({ message: "Active subscription required" });
    }

    try {
      const data = await storage.getPortfolioData();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update session after subscription change (internal use only via webhook)
  async function updateUserSession(req: any, userId: string): Promise<User | null> {
    const user = await storage.getUserById(userId);
    if (!user) return null;
    
    const { password: _, ...userWithoutPassword } = user;
    return new Promise((resolve, reject) => {
      req.login(userWithoutPassword, (err: any) => {
        if (err) reject(err);
        else resolve(user);
      });
    });
  }

  // Stock positions routes
  app.get("/api/stock-positions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (req.user.subscriptionStatus !== 'active') {
      return res.status(403).json({ message: "Active subscription required" });
    }

    try {
      const positions = await storage.getStockPositions();
      res.json(positions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Seed stock positions (development only)
  if (process.env.NODE_ENV === 'development') {
    app.post("/api/admin/stock-positions/seed", async (req, res) => {
      try {
        // Delete existing positions
        await storage.deleteAllStockPositions();

        // Seed stock positions from CSV data
        const positions = [
          { stockName: "NVIDIA", ticker: "NVDA", shares: "50", avgEntryPrice: "850.00", currentPrice: "1130.00" },
          { stockName: "Microsoft", ticker: "MSFT", shares: "30", avgEntryPrice: "420.00", currentPrice: "455.00" },
          { stockName: "Alphabet", ticker: "GOOGL", shares: "40", avgEntryPrice: "135.00", currentPrice: "168.00" },
          { stockName: "AMD", ticker: "AMD", shares: "80", avgEntryPrice: "165.00", currentPrice: "185.00" },
          { stockName: "Palantir", ticker: "PLTR", shares: "200", avgEntryPrice: "22.00", currentPrice: "30.00" },
        ];

        for (const position of positions) {
          await storage.createStockPosition(position);
        }

        res.json({ message: "Stock positions seeded successfully", count: positions.length });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    });
  }

  // Admin: Seed portfolio data (development only - disabled in production)
  if (process.env.NODE_ENV === 'development') {
    app.post("/api/admin/portfolio/seed", async (req, res) => {
      try {
        // Check if data already exists
        const existing = await storage.getPortfolioData();
        if (existing.length > 0) {
          return res.status(400).json({ message: "Portfolio data already exists" });
        }

        // Generate sample portfolio data for the last 6 months
        const data = [];
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 6);

        for (let i = 0; i < 180; i += 7) { // Weekly data points
          const date = new Date(startDate);
          date.setDate(date.getDate() + i);

          // Portfolio grows from 10000 to ~22700 (127% gain)
          const portfolioValue = 10000 + (i * 70) + Math.random() * 500;
          
          // S&P 500 grows more modestly
          const sp500Value = 10000 + (i * 30) + Math.random() * 300;
          
          // NASDAQ somewhere in between
          const nasdaqValue = 10000 + (i * 45) + Math.random() * 400;

          data.push({
            date,
            portfolioValue: portfolioValue.toFixed(2),
            sp500Value: sp500Value.toFixed(2),
            nasdaqValue: nasdaqValue.toFixed(2),
          });
        }

        for (const item of data) {
          await storage.createPortfolioData(item);
        }

        res.json({ message: "Portfolio data seeded successfully", count: data.length });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    });
  }

  const httpServer = createServer(app);

  return httpServer;
}
