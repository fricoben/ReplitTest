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
5. **Theme Toggle**: Light/dark mode support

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

## Recent Changes (October 15, 2025)
- Initial project setup with full authentication system
- Implemented Stripe subscription integration
- Created portfolio dashboard with performance charts
- Added comprehensive design system with light/dark modes
