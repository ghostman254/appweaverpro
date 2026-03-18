import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AdminAnalytics {
  totalUsers: number;
  paidUsers: number;
  pendingUsers: number;
  totalRevenue: number;
  currency: string;
  usdTotal: number;
  exchangeRate: number;
}

export function useAdminAnalytics() {
  const [analytics, setAnalytics] = useState<AdminAnalytics>({
    totalUsers: 0,
    paidUsers: 0,
    pendingUsers: 0,
    totalRevenue: 0,
    currency: 'KES',
    usdTotal: 0,
    exchangeRate: 129,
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
      let totalRevenueKES = 0;
      let usdTotal = 0;

      // Fetch current USD to KES exchange rate
      let usdToKes = 129; // fallback rate
      try {
        const rateRes = await fetch('https://open.er-api.com/v6/latest/USD');
        const rateData = await rateRes.json();
        if (rateData?.rates?.KES) {
          usdToKes = rateData.rates.KES;
        }
      } catch {
        // use fallback rate
      }

      payments?.forEach((payment) => {
        if (payment.payment_status === 'paid') {
          paidUserIds.add(payment.user_id);
          const amt = payment.amount || 0;
          if (payment.currency === 'USD') {
            usdTotal += amt;
            totalRevenueKES += amt * usdToKes;
          } else {
            totalRevenueKES += amt;
          }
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
        totalRevenue: totalRevenueKES,
        currency: 'KES',
        usdTotal,
        exchangeRate: usdToKes,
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
