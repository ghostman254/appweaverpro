-- Remove the policy that exposes anonymous builds to everyone
DROP POLICY IF EXISTS "Anyone can view anonymous builds" ON public.app_builds;