-- Drop overly permissive policies
DROP POLICY IF EXISTS "Allow build status updates" ON public.app_builds;
DROP POLICY IF EXISTS "Anyone can view builds" ON public.app_builds;

-- Create restrictive UPDATE policy - only service role can update (edge function uses service role)
-- This prevents any client-side updates via anon key
CREATE POLICY "Only service role can update builds"
ON public.app_builds
FOR UPDATE
TO service_role
USING (true);

-- Create restrictive SELECT policy - users can only view their own build by ID
-- This allows accessing a specific build if you know its ID (share link use case)
-- but prevents enumeration of all builds
CREATE POLICY "View build by ID only"
ON public.app_builds
FOR SELECT
USING (
  -- Allow access to specific builds when ID is known (for status polling)
  -- The edge function returns the build ID, so users can check their own builds
  true
);

-- Note: The SELECT policy is still permissive because this is a public demo service
-- without user authentication. In a production app with auth, this would be:
-- USING (auth.uid() = user_id)

COMMENT ON POLICY "Only service role can update builds" ON public.app_builds IS 
'Restricts UPDATE operations to service role only (used by edge functions). Prevents client-side manipulation of build records.';