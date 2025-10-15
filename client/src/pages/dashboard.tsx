import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { TrendingUp, TrendingDown, BarChart3, LogOut, Lock } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Fetch user data
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  // Fetch portfolio data
  const { data: portfolioData, isLoading: portfolioLoading } = useQuery({
    queryKey: ["/api/portfolio"],
    enabled: !!user,
  });

  // Fetch stock positions
  const { data: stockPositions, isLoading: positionsLoading } = useQuery({
    queryKey: ["/api/stock-positions"],
    enabled: !!user && user?.subscriptionStatus === "active",
  });

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not log out",
        variant: "destructive",
      });
    }
  };

  if (userLoading) {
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
    setLocation("/login");
    return null;
  }

  // Check subscription status
  const hasActiveSubscription = user.subscriptionStatus === "active";

  if (!hasActiveSubscription) {
    setLocation("/paywall");
    return null;
  }

  // Calculate portfolio stats
  const latestData = portfolioData?.[portfolioData.length - 1];
  const firstData = portfolioData?.[0];
  
  const portfolioReturn = latestData && firstData
    ? ((parseFloat(latestData.portfolioValue) - parseFloat(firstData.portfolioValue)) / parseFloat(firstData.portfolioValue) * 100)
    : 0;

  const sp500Return = latestData && firstData
    ? ((parseFloat(latestData.sp500Value) - parseFloat(firstData.sp500Value)) / parseFloat(firstData.sp500Value) * 100)
    : 0;

  const outperformance = portfolioReturn - sp500Return;

  // Format data for chart
  const chartData = portfolioData?.map((item: any) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    Portfolio: parseFloat(item.portfolioValue),
    'S&P 500': parseFloat(item.sp500Value),
    NASDAQ: parseFloat(item.nasdaqValue),
  })) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-accent" />
              <span className="text-xl font-bold font-serif">Elite Stock Picks</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:block">
                Welcome, <span className="font-medium text-foreground" data-testid="text-username">{user.username}</span>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Portfolio Return</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent" data-testid="text-portfolio-return">
                +{portfolioReturn.toFixed(2)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">Since inception</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">vs S&P 500</CardTitle>
              {outperformance >= 0 ? (
                <TrendingUp className="h-4 w-4 text-accent" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive" />
              )}
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${outperformance >= 0 ? 'text-accent' : 'text-destructive'}`} data-testid="text-outperformance">
                {outperformance >= 0 ? '+' : ''}{outperformance.toFixed(2)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">Outperformance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Value</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-portfolio-value">
                ${latestData ? parseFloat(latestData.portfolioValue).toLocaleString() : '0'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Portfolio value</p>
            </CardContent>
          </Card>
        </div>

        {/* Portfolio Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Portfolio Performance</CardTitle>
            <p className="text-sm text-muted-foreground">
              Track your portfolio performance vs major market indices
            </p>
          </CardHeader>
          <CardContent>
            {portfolioLoading ? (
              <div className="h-96 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Loading chart...</p>
                </div>
              </div>
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis 
                    dataKey="date" 
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="Portfolio" 
                    stroke="hsl(var(--accent))" 
                    strokeWidth={3}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="S&P 500" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="NASDAQ" 
                    stroke="hsl(var(--muted-foreground))" 
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="5 5"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-96 flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No portfolio data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stock Positions Section */}
        {stockPositions && stockPositions.length > 0 && (
          <div className="mt-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Current Holdings</h2>
              <span className="text-sm text-muted-foreground">
                {stockPositions.length} positions
              </span>
            </div>

            {/* Portfolio Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold" data-testid="text-total-invested">
                    ${stockPositions.reduce((sum: number, pos: any) => 
                      sum + (parseFloat(pos.shares) * parseFloat(pos.avgEntryPrice)), 0
                    ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Capital deployed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Current Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold" data-testid="text-current-value">
                    ${stockPositions.reduce((sum: number, pos: any) => 
                      sum + (parseFloat(pos.shares) * parseFloat(pos.currentPrice)), 0
                    ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Market value</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Gain</CardTitle>
                  {(() => {
                    const invested = stockPositions.reduce((sum: number, pos: any) => 
                      sum + (parseFloat(pos.shares) * parseFloat(pos.avgEntryPrice)), 0
                    );
                    const current = stockPositions.reduce((sum: number, pos: any) => 
                      sum + (parseFloat(pos.shares) * parseFloat(pos.currentPrice)), 0
                    );
                    const gain = current - invested;
                    return gain >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-accent" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    );
                  })()}
                </CardHeader>
                <CardContent>
                  {(() => {
                    const invested = stockPositions.reduce((sum: number, pos: any) => 
                      sum + (parseFloat(pos.shares) * parseFloat(pos.avgEntryPrice)), 0
                    );
                    const current = stockPositions.reduce((sum: number, pos: any) => 
                      sum + (parseFloat(pos.shares) * parseFloat(pos.currentPrice)), 0
                    );
                    const gain = current - invested;
                    const gainPercent = (gain / invested) * 100;
                    return (
                      <>
                        <div className={`text-3xl font-bold ${gain >= 0 ? 'text-accent' : 'text-destructive'}`} data-testid="text-total-gain">
                          {gain >= 0 ? '+' : ''}${gain.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {gainPercent >= 0 ? '+' : ''}{gainPercent.toFixed(2)}% return
                        </p>
                      </>
                    );
                  })()}
                </CardContent>
              </Card>
            </div>

            {/* Stock Positions List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stockPositions.map((position: any, index: number) => {
                const invested = parseFloat(position.shares) * parseFloat(position.avgEntryPrice);
                const currentValue = parseFloat(position.shares) * parseFloat(position.currentPrice);
                const gain = currentValue - invested;
                const gainPercent = (gain / invested) * 100;

                return (
                  <Card key={index} className="hover-elevate" data-testid={`card-position-${position.ticker}`}>
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{position.ticker}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">{position.stockName}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">${parseFloat(position.currentPrice).toLocaleString()}</div>
                          <div className={`text-xs ${gainPercent >= 0 ? 'text-accent' : 'text-destructive'}`}>
                            {gainPercent >= 0 ? '+' : ''}{gainPercent.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Shares:</span>
                        <span className="font-medium">{parseFloat(position.shares)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Avg Entry:</span>
                        <span className="font-medium">${parseFloat(position.avgEntryPrice).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Position Value:</span>
                        <span className="font-medium">${currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-sm pt-2 border-t">
                        <span className="text-muted-foreground">Unrealized Gain:</span>
                        <span className={`font-semibold ${gain >= 0 ? 'text-accent' : 'text-destructive'}`}>
                          {gain >= 0 ? '+' : ''}${gain.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Subscription Status */}
        <Card className="mt-8 border-accent/20">
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-accent/10 p-2">
                <Lock className="h-5 w-5 text-accent" />
              </div>
              <div>
                <div className="font-semibold">Premium Member</div>
                <div className="text-sm text-muted-foreground">
                  Active subscription • $49/month
                </div>
              </div>
            </div>
            <Button variant="outline" data-testid="button-manage-subscription">
              Manage Subscription
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
