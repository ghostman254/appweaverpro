-- Add DELETE policies for GDPR compliance

-- Allow users to delete their own profile
CREATE POLICY "Users can delete their own profile"
ON public.profiles
FOR DELETE
USING (auth.uid() = user_id);

-- Allow admins to delete any profile
CREATE POLICY "Admins can delete profiles"
ON public.profiles
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Allow admins to delete payment records (for audit trail management)
CREATE POLICY "Admins can delete payments"
ON public.user_payments
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));