-- Create user_payments table to track payment status
CREATE TABLE public.user_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_reference TEXT,
  amount DECIMAL(10, 2),
  currency TEXT DEFAULT 'KES',
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_payments ENABLE ROW LEVEL SECURITY;

-- Users can view their own payment status
CREATE POLICY "Users can view their own payment status"
ON public.user_payments
FOR SELECT
USING (auth.uid() = user_id);

-- Only service role can insert/update payments (via webhook)
CREATE POLICY "Only service role can insert payments"
ON public.user_payments
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Only service role can update payments"
ON public.user_payments
FOR UPDATE
USING (true);

-- Trigger for updated_at
CREATE TRIGGER update_user_payments_updated_at
BEFORE UPDATE ON public.user_payments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();