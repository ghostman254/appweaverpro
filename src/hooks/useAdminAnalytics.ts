import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AdminAnalytics {
  totalUsers: number;
  paidUsers: number;
  pendingUsers: number;
  totalRevenue: number;
  currency: string;
}

export function useAdminAnalytics() {
  const [analytics, setAnalytics] = useState<AdminAnalytics>({
    totalUsers: 0,
    paidUsers: 0,
    pendingUsers: 0,
    totalRevenue: 0,
    currency: 'KES',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch all profiles count
      const { count: totalUsers, error: profilesError } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      if (profilesError) throw profilesError;

      // Fetch all payments
      const { data: payments, error: paymentsError } = await supabase
        .from('user_payments')
        .select('user_id, payment_status, amount, currency');

      if (paymentsError) throw paymentsError;

      // Calculate unique paid and pending users
      const paidUserIds = new Set<string>();
      const pendingUserIds = new Set<string>();
      let totalRevenue = 0;
      let currency = 'KES';

      payments?.forEach((payment) => {
        if (payment.payment_status === 'paid') {
          paidUserIds.add(payment.user_id);
          totalRevenue += payment.amount || 0;
          if (payment.currency) currency = payment.currency;
        } else if (payment.payment_status === 'pending') {
          // Only count as pending if not already paid
          if (!paidUserIds.has(payment.user_id)) {
            pendingUserIds.add(payment.user_id);
          }
        }
      });

      setAnalytics({
        totalUsers: totalUsers || 0,
        paidUsers: paidUserIds.size,
        pendingUsers: pendingUserIds.size,
        totalRevenue,
        currency,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return { analytics, isLoading, error, refetch: fetchAnalytics };
}
