# Elite Stock Picks - Stock Subscription Platform

## Overview
A full-stack subscription-based platform for premium stock picks and portfolio tracking. Users can sign up, subscribe via Stripe, and access a members-only dashboard with portfolio performance analytics.

## Architecture
- **Frontend**: React + TypeScript with Wouter routing
- **Backend**: Express.js with Passport.js authentication
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Payments**: Stripe subscriptions ($49/month)
- **Styling**: Tailwind CSS + Shadcn UI components

## Key Features
1. **Home Page**: Marketing page with stock performance stats, features, and pricing
2. **Authentication**: Email/password signup and login with session management
3. **Subscription Paywall**: Stripe integration for premium access
4. **Dashboard**: Interactive portfolio chart comparing performance vs S&P 500 and NASDAQ
5. **Stock Positions**: Detailed holdings display with portfolio summary and individual position cards
6. **Theme Toggle**: Light/dark mode support

## Database Schema

### Users Table
- `id` (UUID): Primary key
- `username`: Unique username
- `email`: Unique email
- `password`: Hashed password
- `stripeCustomerId`: Stripe customer ID
- `stripeSubscriptionId`: Stripe subscription ID
- `subscriptionStatus`: active/canceled/etc
- `createdAt`: Timestamp

### Portfolio Data Table
- `id` (serial): Primary key
- `date`: Data point date
- `portfolioValue`: Portfolio performance value
- `sp500Value`: S&P 500 benchmark value
- `nasdaqValue`: NASDAQ benchmark value

### Stock Positions Table
- `id` (serial): Primary key
- `stockName`: Company name (e.g., "NVIDIA Corporation")
- `ticker`: Stock ticker symbol (e.g., "NVDA")
- `shares`: Number of shares owned
- `avgEntryPrice`: Average purchase price per share
- `currentPrice`: Current market price per share

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - Login with credentials
- `POST /api/auth/logout` - Logout current user
- `GET /api/auth/me` - Get current user

### Stripe
- `POST /api/get-or-create-subscription` - Create or retrieve Stripe subscription

### Portfolio
- `GET /api/portfolio` - Get portfolio data (requires active subscription)
- `POST /api/portfolio/seed` - Seed sample portfolio data

### Stock Positions
- `GET /api/stock-positions` - Get stock holdings (requires active subscription)
- `POST /api/admin/stock-positions/seed` - Seed sample stock positions (development only)

## User Flow
1. Visit home page → Sign up
2. Redirected to dashboard (no subscription)
3. Redirected to paywall page
4. Subscribe via Stripe
5. Access dashboard with portfolio chart

## Design System
- Primary: Deep blue (#1a3a52) - trust and stability
- Accent: Success green (#3da56a) - growth and profit
- Fonts: Inter (body), Space Grotesk (headings)
- Responsive design with mobile-first approach

## Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `STRIPE_SECRET_KEY`: Stripe secret key
- `VITE_STRIPE_PUBLIC_KEY`: Stripe public key (frontend)

## Development Commands
- `npm run dev` - Start development server
- `npm run db:push` - Push schema changes to database

## Security Notes

### ⚠️ Production Requirements
The current implementation requires these security enhancements before production deployment:

1. **Stripe Webhook Signature Verification** (CRITICAL)
   - Current state: Webhook endpoint accepts events without signature verification
   - Required: Implement `stripe.webhooks.constructEvent()` with webhook secret
   - Location: `server/routes.ts` - `/api/stripe/webhook` endpoint
   - Without this, subscription status can be manipulated

2. **Webhook Secret Configuration**
   - Add `STRIPE_WEBHOOK_SECRET` environment variable
   - Configure in Stripe Dashboard → Webhooks → Add endpoint
   - Use in production: `stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)`

3. **Subscription Verification**
   - Always refetch subscription from Stripe API before updating local status
   - Never trust inbound webhook payload fields without verification

### Development vs Production
- **Development**: Admin seed endpoint available at `/api/admin/portfolio/seed`
- **Production**: Seed endpoint disabled (NODE_ENV check)
- **Testing**: Use Stripe test mode keys for development

## Recent Changes (October 15, 2025)
- Initial project setup with full authentication system
- Implemented Stripe subscription integration with webhook handling
- Created portfolio dashboard with performance charts
- Added comprehensive design system with light/dark modes
- Security hardening: Removed payment bypass endpoints, protected admin routes
- Database schema includes Stripe subscription tracking
- **Stock Positions Feature**: Added detailed stock holdings display with:
  - Database schema for storing stock positions (ticker, shares, prices)
  - API endpoints for fetching stock positions (subscription-protected)
  - Portfolio summary cards showing Total Invested, Current Value, and Total Gain
  - Individual position cards with gain/loss calculations and proper formatting
  - Imported real portfolio data: NVDA, MSFT, GOOGL, AMD, PLTR ($78,100 total invested)
