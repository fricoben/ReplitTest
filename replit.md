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
2. **Authentication**: Traditional email/password authentication using Passport.js (passport-local strategy) with bcrypt password hashing
3. **Subscription Paywall**: Stripe integration for premium access
4. **Dashboard**: Interactive portfolio chart comparing performance vs S&P 500 and NASDAQ
5. **Stock Positions**: Detailed holdings display with portfolio summary and individual position cards
6. **Theme Toggle**: Light/dark mode support

## Database Schema

### Users Table
- `id` (serial): Primary key
- `email` (varchar, unique): User's email address
- `passwordHash` (varchar): Bcrypt hashed password
- `stripeCustomerId` (varchar): Stripe customer ID
- `stripeSubscriptionId` (varchar): Stripe subscription ID
- `subscriptionStatus` (varchar): active/canceled/null for new users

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
- `POST /api/auth/register` - Create new user account (email + password)
- `POST /api/auth/login` - Login with credentials (email + password)
- `POST /api/auth/logout` - Logout current user
- `GET /api/auth/user` - Get current authenticated user

### Stripe
- `POST /api/get-or-create-subscription` - Create or retrieve Stripe subscription

### Portfolio
- `GET /api/portfolio` - Get portfolio data (requires active subscription)
- `POST /api/portfolio/seed` - Seed sample portfolio data

### Stock Positions
- `GET /api/stock-positions` - Get stock holdings (requires active subscription)
- `POST /api/admin/stock-positions/seed` - Seed sample stock positions (development only)

### Object Storage
- `GET /public-objects/:filePath(*)` - Serve public assets from Replit Object Storage
- `POST /api/admin/upload-image` - Upload image to object storage (development only)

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
- `SESSION_SECRET`: Session encryption key (for express-session)
- `STRIPE_SECRET_KEY`: Stripe secret key
- `VITE_STRIPE_PUBLIC_KEY`: Stripe public key (frontend)
- `PUBLIC_OBJECT_SEARCH_PATHS`: Replit Object Storage bucket path for public assets

## Authentication Implementation
- **Strategy**: Passport.js with passport-local strategy
- **Password Hashing**: bcrypt (10 salt rounds)
- **Session Management**: express-session with memorystore
- **Security**: All user responses sanitize passwordHash before sending to client
- **Frontend**: Credentials included in all requests for session cookie handling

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

## Recent Changes (October 16, 2025)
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
- **Traditional Authentication Migration**: Replaced Replit Auth with email/password authentication
  - Migrated to Passport.js passport-local strategy with bcrypt
  - Updated database schema (removed Replit Auth fields, added passwordHash)
  - Created login and signup pages with email/password forms
  - Fixed security vulnerabilities (password hash sanitization)
  - Fixed routing bugs (added /dashboard route, fixed setState during render)
  - End-to-end authentication flow tested and verified
- **Stripe Integration Fixes** (October 16, 2025):
  - Fixed subscription creation to use existing product ID `prod_TEqv0ZwI85nXqa`
  - Added `/api/sync-subscription` endpoint to sync subscription status after payment
  - Updated subscription flow to immediately update status when payment succeeds
  - Frontend now calls sync endpoint after successful payment for instant access
  - Subscription verification checks for product ID `prod_TEqv0ZwI85nXqa` specifically
- **Dashboard Redesign** (October 16, 2025):
  - Updated stock positions schema to match CSV structure with computed fields
  - Added investedCapital, currentValue, unrealizedGain, unrealizedGainPercent to database
  - Replaced portfolio performance chart with stock positions table
  - New dashboard shows 3 summary cards: Total Value, Total Capital Gains, Biggest Winner
  - Stock table displays all CSV columns: Stock, Ticker, Shares, Prices, Capital, Value, Gains
  - Portfolio data: NVDA, MSFT, GOOGL, AMD, PLTR ($97,670 total value, +$19,570 gains)
- **Logout & UI Fixes** (October 16, 2025):
  - Fixed logout flow to use POST /api/auth/logout instead of OIDC logout endpoint
  - Logout now properly redirects to home page (/) after clearing session
  - Updated 404 page to use semantic color tokens (text-card-foreground) for proper contrast
  - 404 page title now displays with white/light text on dark card background
- **Replit Object Storage Integration** (October 16, 2025):
  - Integrated Replit Object Storage for serving public assets (images)
  - Added ReLens thumbnail image to object storage bucket
  - Created admin upload endpoint for managing storage assets
  - Landing page now displays promotional image from object storage
