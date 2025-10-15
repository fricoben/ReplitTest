import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Lock, TrendingUp, Shield } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Paywall() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isActivating, setIsActivating] = useState(false);

  // Demo mode: Skip payment for testing
  const handleTestActivation = async () => {
    setIsActivating(true);
    try {
      await apiRequest("POST", "/api/subscription/activate", {});
      toast({
        title: "Subscription Activated",
        description: "Demo mode - subscription activated without payment",
      });
      window.location.href = "/dashboard"; // Force reload to refresh user session
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not activate subscription",
        variant: "destructive",
      });
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-6">
            <TrendingUp className="h-10 w-10 text-accent" />
            <span className="text-3xl font-bold font-serif">Elite Stock Picks</span>
          </div>
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full mb-6">
            <Lock className="h-4 w-4" />
            <span className="text-sm font-medium">Premium Content</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold font-serif mb-4">
            Unlock Your Full Potential
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Get instant access to our portfolio dashboard and start tracking market-beating returns
          </p>
        </div>

        <Card className="border-2 mb-8">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-3xl font-bold">Premium Membership</CardTitle>
            <div className="mt-4">
              <span className="text-5xl font-bold">$49</span>
              <span className="text-xl text-muted-foreground">/month</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">Cancel anytime, no questions asked</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold">Full Portfolio Access</div>
                  <div className="text-sm text-muted-foreground">
                    View our complete portfolio with real-time performance tracking
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold">Expert Stock Analysis</div>
                  <div className="text-sm text-muted-foreground">
                    Detailed research and analysis on every pick we make
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold">Real-Time Alerts</div>
                  <div className="text-sm text-muted-foreground">
                    Get instant notifications for new picks and portfolio updates
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold">Performance Comparison</div>
                  <div className="text-sm text-muted-foreground">
                    Track our performance vs S&P 500 and NASDAQ
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t">
              <div className="flex items-center gap-3 mb-6 text-sm">
                <Shield className="h-5 w-5 text-accent" />
                <span className="text-muted-foreground">
                  30-day money-back guarantee • Secure payment via Stripe
                </span>
              </div>
              
              <Link href="/subscribe">
                <Button size="lg" className="w-full text-lg" data-testid="button-subscribe">
                  Subscribe Now
                </Button>
              </Link>
              
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground mb-2">Testing mode:</p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full" 
                  onClick={handleTestActivation}
                  disabled={isActivating}
                  data-testid="button-test-activate"
                >
                  {isActivating ? "Activating..." : "Activate Demo Access (Skip Payment)"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Join 10,000+ investors already beating the market
          </p>
          <Link href="/dashboard">
            <a className="text-sm text-primary hover:underline" data-testid="link-back-dashboard">
              ← Back to Dashboard
            </a>
          </Link>
        </div>
      </div>
    </div>
  );
}
