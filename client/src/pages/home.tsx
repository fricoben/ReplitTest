import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { TrendingUp, Shield, Zap, BarChart3, ArrowRight, CheckCircle2 } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-accent" />
              <span className="text-xl font-bold font-serif">Elite Stock Picks</span>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Link href="/login">
                <Button variant="ghost" data-testid="button-login">
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button data-testid="button-signup">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 sm:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold font-serif tracking-tight mb-6">
              Stock Picks
              <span className="block text-accent mt-2">Outperforming the Market</span>
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Join thousands of investors beating the market with our expert analysis and proven track record
            </p>
            
            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mb-12">
              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-bold text-accent mb-2">+127%</div>
                <div className="text-sm text-muted-foreground">vs S&P 500</div>
              </div>
              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-bold text-accent mb-2">10,000+</div>
                <div className="text-sm text-muted-foreground">Active Investors</div>
              </div>
              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-bold text-accent mb-2">92%</div>
                <div className="text-sm text-muted-foreground">Win Rate</div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="text-lg px-8" data-testid="button-hero-cta">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-lg px-8" data-testid="button-view-performance">
                View Performance
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold font-serif mb-4">Why Elite Stock Picks?</h2>
            <p className="text-xl text-muted-foreground">Proven strategies, expert analysis, exceptional results</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="hover-elevate">
              <CardContent className="p-8">
                <div className="rounded-lg bg-accent/10 w-12 h-12 flex items-center justify-center mb-6">
                  <BarChart3 className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Expert Analysis</h3>
                <p className="text-muted-foreground">
                  Our team of seasoned analysts provides deep market insights and data-driven recommendations
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-8">
                <div className="rounded-lg bg-accent/10 w-12 h-12 flex items-center justify-center mb-6">
                  <Zap className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Real-Time Alerts</h3>
                <p className="text-muted-foreground">
                  Get instant notifications when we identify new opportunities or update our positions
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-8">
                <div className="rounded-lg bg-accent/10 w-12 h-12 flex items-center justify-center mb-6">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Proven Track Record</h3>
                <p className="text-muted-foreground">
                  Years of consistent outperformance with full transparency on all our picks
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Social Proof / Pricing Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="border-2">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold font-serif mb-4">Unlock Premium Stock Picks</h2>
              <div className="text-5xl font-bold mb-2">$49<span className="text-2xl text-muted-foreground">/month</span></div>
              <p className="text-muted-foreground mb-8">Cancel anytime, no questions asked</p>
              
              <div className="space-y-4 mb-8 text-left max-w-md mx-auto">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                  <span>Full access to all stock picks and analysis</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                  <span>Real-time portfolio tracking and updates</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                  <span>Exclusive market insights and reports</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                  <span>30-day money-back guarantee</span>
                </div>
              </div>

              <Link href="/signup">
                <Button size="lg" className="text-lg px-12" data-testid="button-pricing-cta">
                  Start Your Free Trial
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-muted-foreground">
            <p className="mb-2">© 2024 Elite Stock Picks. All rights reserved.</p>
            <p className="text-xs">
              Investment involves risk. Past performance does not guarantee future results.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
