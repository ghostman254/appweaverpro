import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminAnalytics } from '@/hooks/useAdminAnalytics';
import { Users, CreditCard, Clock, TrendingUp } from 'lucide-react';

interface AdminAnalyticsProps {
  onViewAllUsers?: () => void;
}

export function AdminAnalytics({ onViewAllUsers }: AdminAnalyticsProps) {
  const { analytics, isLoading, error } = useAdminAnalytics();

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const conversionRate = analytics.totalUsers > 0 
    ? ((analytics.paidUsers / analytics.totalUsers) * 100).toFixed(1) 
    : '0';

  if (error) {
    return (
      <Card className="mb-8 border-destructive/50">
        <CardContent className="py-6 text-center text-destructive">
          Failed to load analytics: {error}
        </CardContent>
      </Card>
    );
  }

  const stats = [
    {
      title: 'Total Users',
      value: analytics.totalUsers,
      icon: Users,
      description: 'Click to view all',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      onClick: onViewAllUsers,
    },
    {
      title: 'Paid Users',
      value: analytics.paidUsers,
      icon: CreditCard,
      description: `${conversionRate}% conversion`,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Pending Payments',
      value: analytics.pendingUsers,
      icon: Clock,
      description: 'Awaiting payment',
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(analytics.totalRevenue, 'KES'),
      icon: TrendingUp,
      description: analytics.usdTotal > 0 
        ? `Incl. $${analytics.usdTotal} USD @ ${analytics.exchangeRate.toFixed(1)} KES/USD`
        : 'Lifetime earnings',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      isNumeric: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, index) => (
        <Card 
          key={index} 
          className={`relative overflow-hidden ${stat.onClick ? 'cursor-pointer hover:border-primary/50 transition-colors' : ''}`}
          onClick={stat.onClick}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <>
                <Skeleton className="h-8 w-24 mb-1" />
                <Skeleton className="h-4 w-20" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {stat.isNumeric === false ? stat.value : stat.value.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
