import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { TrendingUp, LogOut, DollarSign, Trophy, TrendingDown } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, isLoading: userLoading } = useAuth();

  // Fetch stock positions
  const { data: stockPositions, isLoading: positionsLoading } = useQuery({
    queryKey: ["/api/stock-positions"],
    enabled: !!user && user?.subscriptionStatus === "active",
  });

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/";
    }
  };

  // Check subscription status and redirect if needed
  useEffect(() => {
    if (user && user.subscriptionStatus !== "active") {
      setLocation("/paywall");
    }
  }, [user, setLocation]);

  if (userLoading || positionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Check subscription status
  const hasActiveSubscription = user.subscriptionStatus === "active";

  if (!hasActiveSubscription) {
    return null;
  }

  // Calculate portfolio stats
  const totalValue = stockPositions?.reduce((sum: number, pos: any) => 
    sum + parseFloat(pos.currentValue), 0) || 0;
  
  const totalCapitalGains = stockPositions?.reduce((sum: number, pos: any) => 
    sum + parseFloat(pos.unrealizedGain), 0) || 0;
  
  // Find biggest winner by percentage gain
  const biggestWinner = stockPositions?.reduce((max: any, pos: any) => {
    const gainPercent = parseFloat(pos.unrealizedGainPercent);
    const maxGainPercent = max ? parseFloat(max.unrealizedGainPercent) : -Infinity;
    return gainPercent > maxGainPercent ? pos : max;
  }, null);

  // Display name
  const displayName = user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}`
    : user.email || "User";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-accent" />
              <span className="text-xl font-bold font-serif">Elite Stock Picks</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:block">
                Welcome, <span className="font-medium text-foreground" data-testid="text-username">{displayName}</span>
              </span>
              <ThemeToggle />
              <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-value">
                ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Current portfolio value</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Capital Gains</CardTitle>
              {totalCapitalGains >= 0 ? (
                <TrendingUp className="h-4 w-4 text-accent" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive" />
              )}
            </CardHeader>
            <CardContent>
              <div 
                className={`text-3xl font-bold ${totalCapitalGains >= 0 ? 'text-accent' : 'text-destructive'}`}
                data-testid="text-total-gains"
              >
                {totalCapitalGains >= 0 ? '+' : ''}${totalCapitalGains.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Unrealized gains</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Biggest Winner</CardTitle>
              <Trophy className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              {biggestWinner ? (
                <>
                  <div className="text-3xl font-bold text-accent" data-testid="text-biggest-winner">
                    {biggestWinner.ticker}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    +{parseFloat(biggestWinner.unrealizedGainPercent).toFixed(2)}% gain
                  </p>
                </>
              ) : (
                <div className="text-muted-foreground">No data</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stock Positions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Stock Positions</CardTitle>
          </CardHeader>
          <CardContent>
            {stockPositions && stockPositions.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Stock</TableHead>
                    <TableHead>Ticker</TableHead>
                    <TableHead className="text-right">Shares</TableHead>
                    <TableHead className="text-right">Avg Entry Price</TableHead>
                    <TableHead className="text-right">Current Price</TableHead>
                    <TableHead className="text-right">Invested Capital</TableHead>
                    <TableHead className="text-right">Current Value</TableHead>
                    <TableHead className="text-right">Unrealized Gain</TableHead>
                    <TableHead className="text-right">Gain %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockPositions.map((position: any, index: number) => {
                    const gainPercent = parseFloat(position.unrealizedGainPercent);
                    const unrealizedGain = parseFloat(position.unrealizedGain);
                    const isPositive = unrealizedGain >= 0;
                    
                    return (
                      <TableRow key={index} data-testid={`row-stock-${position.ticker}`}>
                        <TableCell className="font-medium">{position.stockName}</TableCell>
                        <TableCell>
                          <span className="font-mono font-semibold">{position.ticker}</span>
                        </TableCell>
                        <TableCell className="text-right">{parseFloat(position.shares).toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          ${parseFloat(position.avgEntryPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          ${parseFloat(position.currentPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          ${parseFloat(position.investedCapital).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          ${parseFloat(position.currentValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className={`text-right font-semibold ${isPositive ? 'text-accent' : 'text-destructive'}`}>
                          {isPositive ? '+' : ''}${unrealizedGain.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className={`text-right font-semibold ${isPositive ? 'text-accent' : 'text-destructive'}`}>
                          {isPositive ? '+' : ''}{gainPercent.toFixed(2)}%
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No stock positions available
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
