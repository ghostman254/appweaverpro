-- Enable realtime for user_payments table so payment status updates instantly
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_payments;