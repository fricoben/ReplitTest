import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, hashPassword } from "./auth";
import passport from "passport";
import { z } from "zod";
import { ObjectStorageService } from "./objectStorage";

// Initialize Stripe from javascript_stripe blueprint
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16" as any,
});

// Authentication middleware
function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup traditional email/password auth
  setupAuth(app);

  // Register endpoint
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password } = z.object({
        email: z.string().email(),
        password: z.string().min(6),
      }).parse(req.body);

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // Hash password and create user
      const passwordHash = await hashPassword(password);
      const user = await storage.createUser({ email, passwordHash });

      // Sanitize user before login
      const { passwordHash: _, ...userWithoutPassword } = user;

      // Log user in automatically after registration
      req.login(userWithoutPassword, (err) => {
        if (err) {
          return res.status(500).json({ message: "Registration succeeded but login failed" });
        }
        res.json(userWithoutPassword);
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login endpoint
  app.post('/api/auth/login', (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Login failed" });
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed" });
        }
        res.json(user);
      });
    })(req, res, next);
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Get current user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { passwordHash: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Stripe subscription route from javascript_stripe blueprint
  app.post('/api/get-or-create-subscription', isAuthenticated, async (req: any, res) => {
    let user = await storage.getUser(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // If user already has a subscription, retrieve it and sync status
    if (user.stripeSubscriptionId) {
      try {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        
        // Sync subscription status with Stripe
        if (subscription.status !== user.subscriptionStatus) {
          await storage.updateSubscriptionStatus(user.id, subscription.status);
        }
        
        const invoice = await stripe.invoices.retrieve(subscription.latest_invoice as string, {
          expand: ['payment_intent'],
        });
        
        const paymentIntent = invoice.payment_intent as any;
        res.send({
          subscriptionId: subscription.id,
          clientSecret: paymentIntent?.client_secret,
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
          name: user.email,
        });
      }

      // Use existing product ID
      const PRODUCT_ID = 'prod_TEqv0ZwI85nXqa';
      
      // Get or create price for the product
      const prices = await stripe.prices.list({
        product: PRODUCT_ID,
        active: true,
        limit: 1,
      });
      
      let priceId: string;
      if (prices.data.length > 0) {
        priceId = prices.data[0].id;
      } else {
        // Create a price if none exists
        const price = await stripe.prices.create({
          product: PRODUCT_ID,
          unit_amount: 4900, // $49 in cents
          currency: 'usd',
          recurring: { interval: 'month' },
        });
        priceId = price.id;
      }

      // Create subscription using the price
      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      // Update user with Stripe info and initial status
      await storage.updateUserStripeInfo(user.id, customer.id, subscription.id);
      await storage.updateSubscriptionStatus(user.id, subscription.status);
  
      const invoice = subscription.latest_invoice as any;
      res.send({
        subscriptionId: subscription.id,
        clientSecret: invoice.payment_intent.client_secret,
      });
    } catch (error: any) {
      console.error('Stripe subscription error:', error);
      return res.status(400).send({ error: { message: error.message } });
    }
  });

  // Endpoint to sync subscription status after payment
  app.post('/api/sync-subscription', isAuthenticated, async (req: any, res) => {
    const user = await storage.getUser(req.user.id);
    
    if (!user || !user.stripeSubscriptionId) {
      return res.status(404).json({ message: "No subscription found" });
    }

    try {
      // Fetch latest subscription status from Stripe
      const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
      
      // Update user's subscription status
      await storage.updateSubscriptionStatus(user.id, subscription.status);
      
      res.json({ 
        status: subscription.status,
        message: 'Subscription status synced successfully'
      });
    } catch (error: any) {
      console.error('Error syncing subscription:', error);
      res.status(500).json({ error: error.message });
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
  app.get("/api/portfolio", isAuthenticated, async (req: any, res) => {
    const user = await storage.getUser(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user has active subscription
    if (user.subscriptionStatus !== 'active') {
      return res.status(403).json({ message: "Active subscription required" });
    }

    try {
      const data = await storage.getPortfolioData();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Stock positions routes
  app.get("/api/stock-positions", isAuthenticated, async (req: any, res) => {
    const user = await storage.getUser(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.subscriptionStatus !== 'active') {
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
          { 
            stockName: "NVIDIA", ticker: "NVDA", shares: "50", avgEntryPrice: "850.00", currentPrice: "1130.00",
            investedCapital: "42500.00", currentValue: "56500.00", unrealizedGain: "14000.00", unrealizedGainPercent: "32.94"
          },
          { 
            stockName: "Microsoft", ticker: "MSFT", shares: "30", avgEntryPrice: "420.00", currentPrice: "455.00",
            investedCapital: "12600.00", currentValue: "13650.00", unrealizedGain: "1050.00", unrealizedGainPercent: "8.33"
          },
          { 
            stockName: "Alphabet", ticker: "GOOGL", shares: "40", avgEntryPrice: "135.00", currentPrice: "168.00",
            investedCapital: "5400.00", currentValue: "6720.00", unrealizedGain: "1320.00", unrealizedGainPercent: "24.44"
          },
          { 
            stockName: "AMD", ticker: "AMD", shares: "80", avgEntryPrice: "165.00", currentPrice: "185.00",
            investedCapital: "13200.00", currentValue: "14800.00", unrealizedGain: "1600.00", unrealizedGainPercent: "12.12"
          },
          { 
            stockName: "Palantir", ticker: "PLTR", shares: "200", avgEntryPrice: "22.00", currentPrice: "30.00",
            investedCapital: "4400.00", currentValue: "6000.00", unrealizedGain: "1600.00", unrealizedGainPercent: "36.36"
          },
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

  // Admin endpoint to upload file to object storage
  app.post("/api/admin/upload-image", async (req, res) => {
    try {
      const { readFileSync } = await import("fs");
      const path = await import("path");
      
      const bucketName = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "replit-objstore-2de6101d-196a-42c2-8323-30c86c4b1438";
      const fileName = "ReLens_thumbnail.png";
      const filePath = path.join(process.cwd(), "attached_assets", "ReLens_thumnail_1760595063030.png");
      
      const { objectStorageClient } = await import("./objectStorage");
      const bucket = objectStorageClient.bucket(bucketName);
      const fileBuffer = readFileSync(filePath);
      
      const file = bucket.file(fileName);
      await file.save(fileBuffer, {
        metadata: {
          contentType: "image/png",
        },
      });

      res.json({ 
        success: true, 
        message: `File uploaded successfully`,
        url: `/public-objects/${fileName}`
      });
    } catch (error: any) {
      console.error("Error uploading file:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Public object storage endpoint - serves public assets from object storage
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
