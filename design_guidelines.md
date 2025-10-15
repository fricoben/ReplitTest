# Design Guidelines: Stock Picks Subscription Platform

## Design Approach
**Reference-Based Approach** drawing inspiration from modern fintech leaders (Robinhood, Stripe, Coinbase) that balance trust-building with conversion optimization. The design emphasizes credibility through clean professionalism while strategically using visual elements to drive subscriptions.

## Core Design Principles
1. **Trust First**: Every design choice reinforces credibility and financial competence
2. **Data Clarity**: Portfolio visualizations prioritize readability and insight
3. **Conversion Focus**: Strategic CTAs and value propositions throughout
4. **Premium Feel**: Subscription service demands elevated aesthetics

## Color Palette

### Light Mode
- **Primary Brand**: 220 75% 25% (Deep professional blue - trust and stability)
- **Accent/CTA**: 155 65% 45% (Success green - growth and profit)
- **Background**: 220 15% 98% (Soft cool white)
- **Surface**: 0 0% 100% (Pure white for cards/dashboard)
- **Text Primary**: 220 25% 15% (Near black with blue undertone)
- **Text Secondary**: 220 15% 45% (Medium gray)

### Dark Mode
- **Primary Brand**: 220 70% 60% (Lighter blue for contrast)
- **Accent/CTA**: 155 55% 55% (Muted success green)
- **Background**: 220 20% 10% (Deep navy-black)
- **Surface**: 220 15% 15% (Elevated dark surface)
- **Text Primary**: 220 10% 95% (Off-white)
- **Text Secondary**: 220 10% 65% (Muted gray)

## Typography
- **Primary Font**: Inter (Google Fonts) - Clean, modern, excellent for data
- **Display Font**: Space Grotesk (Google Fonts) - Bold headlines and marketing copy
- **Heading Scale**: text-5xl (hero), text-4xl (h1), text-3xl (h2), text-2xl (h3)
- **Body**: text-base (16px) with text-lg (18px) for marketing copy
- **Data/Numbers**: Tabular numbers, font-medium for portfolio values

## Layout System
**Spacing Primitives**: Use Tailwind units of **4, 6, 8, 12, 16, 20, 24** for consistent rhythm
- Section padding: py-20 to py-32 (desktop), py-12 to py-16 (mobile)
- Component gaps: gap-6 to gap-8 standard, gap-12 for major sections
- Container max-widths: max-w-7xl (marketing), max-w-6xl (dashboard)

## Component Library

### Home/Marketing Page
**Hero Section** (80vh):
- Large hero image showcasing financial success/growth charts as background
- Prominent headline: "Stock Picks Outperforming the Market"
- Supporting stat callouts (e.g., "+127% vs S&P 500")
- Dual CTAs: Primary "Start Free Trial" + Secondary "See Performance"
- Trust indicators: "Trusted by 10,000+ investors"

**Social Proof Section**:
- Performance metrics grid: 3-column (desktop) with key stats
- Animated counter numbers showing returns
- Comparison chart: Your picks vs market indices

**Features Section**:
- 2-column layout with alternating image/text blocks
- Feature cards with icons: Expert analysis, Real-time alerts, Portfolio tracking
- Each feature includes benefit-focused copy and supporting visuals

**Pricing/CTA Section**:
- Single prominent pricing card (centered, elevated)
- Clear value props with checkmarks
- Money-back guarantee badge
- Strong CTA button with urgency ("Limited spots available")

**Footer**:
- Comprehensive: Quick links, social proof stats, newsletter signup
- Legal disclaimers (required for financial services)
- Social media links and contact info

### Authentication Pages
- Centered card layout (max-w-md) with soft shadows
- Clean form fields with clear labels
- Social login option divider
- Link to alternate action (signup ↔ login)
- Subtle background pattern or gradient

### Paywall Page
- Centered upgrade prompt with clear value restatement
- Visual comparison: Free vs Premium features table
- Prominent "Unlock Full Access" CTA
- Security badges (Stripe, SSL indicators)
- Testimonial quote from satisfied subscriber

### Members Dashboard
**Layout**: Sidebar navigation + main content area
- **Sidebar**: Logo, nav items (Dashboard, Portfolio, Settings), user profile
- **Dashboard Header**: Welcome message, account status, subscription details
- **Portfolio Chart**: Full-width interactive line chart showing performance over time
  - Multi-line comparison (Your portfolio, S&P 500, NASDAQ)
  - Time range selector (1W, 1M, 3M, 1Y, All)
  - Hover tooltips with exact values
- **Holdings Table**: Card-based grid showing individual stocks
  - Columns: Symbol, Name, Shares, Current Price, Gain/Loss (color-coded)
  - Sortable headers
- **Performance Cards**: 2-4 column grid with key metrics
  - Total return, Win rate, Best performer, Watchlist

## Images

**Hero Image**: High-quality stock photo of ascending financial charts/graphs with professional lighting, creating optimism and growth feeling. Dimensions: 1920x1080, positioned as background with dark overlay (40% opacity) for text readability.

**Feature Images**: Professional photography or clean illustrations showing:
1. Dashboard/analytics screenshot (actual product preview)
2. Mobile app interface with notifications
3. Research/analysis workspace with multiple monitors
4. Happy investor reviewing portfolio on laptop

**Social Proof**: Headshots for testimonials (circular crop, 80x80px), professional quality.

## Chart Visualization
- Use Chart.js or Recharts for interactive graphs
- Color scheme: Green for gains, red for losses, blue for neutral/comparison
- Clean grid lines with low opacity
- Smooth line rendering with gradient fill beneath
- Responsive: Adapts from desktop (full detail) to mobile (simplified)

## Animations
- Subtle entrance animations for marketing sections (fade-in on scroll)
- Number counter animation for statistics
- Smooth chart rendering on dashboard load
- Button hover states with scale transform
- NO distracting or excessive motion

## Accessibility
- WCAG AA contrast ratios throughout
- Form inputs with clear focus states
- Dark mode optimized for extended dashboard use
- Keyboard navigation support
- Screen reader labels for charts and data