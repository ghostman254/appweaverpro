import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface PaymentStatus {
  isPaid: boolean;
  isLoading: boolean;
  paymentReference: string | null;
  paidAt: string | null;
}

export function usePaymentStatus(): PaymentStatus {
  const { user } = useAuth();
  const [isPaid, setIsPaid] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [paidAt, setPaidAt] = useState<string | null>(null);

  useEffect(() => {
    async function checkPaymentStatus() {
      if (!user) {
        setIsLoading(false);
        setIsPaid(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('user_payments')
          .select('payment_status, payment_reference, paid_at')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error checking payment status:', error);
        }

        if (data && data.payment_status === 'paid') {
          setIsPaid(true);
          setPaymentReference(data.payment_reference);
          setPaidAt(data.paid_at);
        } else {
          setIsPaid(false);
        }
      } catch (err) {
        console.error('Payment status check failed:', err);
      } finally {
        setIsLoading(false);
      }
    }

    checkPaymentStatus();

    // Set up realtime subscription for payment updates
    if (user) {
      const channel = supabase
        .channel('payment-status')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'user_payments',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const newData = payload.new as { payment_status: string; payment_reference: string; paid_at: string };
            if (newData.payment_status === 'paid') {
              setIsPaid(true);
              setPaymentReference(newData.payment_reference);
              setPaidAt(newData.paid_at);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  return { isPaid, isLoading, paymentReference, paidAt };
}
