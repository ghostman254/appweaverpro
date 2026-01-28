-- Add index for efficient rate limiting queries
CREATE INDEX IF NOT EXISTS idx_builds_user_created ON public.app_builds(user_id, created_at);

-- Make storage buckets private
UPDATE storage.buckets SET public = false WHERE id = 'app-icons';
UPDATE storage.buckets SET public = false WHERE id = 'app-bundles';

-- Drop existing permissive storage policies
DROP POLICY IF EXISTS "Anyone can upload app icons" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view app icons" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view app bundles" ON storage.objects;
DROP POLICY IF EXISTS "Service can upload app bundles" ON storage.objects;

-- Create restrictive storage policies for app-icons
-- Service role can upload icons (via edge function)
CREATE POLICY "Service role can upload icons"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'app-icons');

-- Service role can read icons (for edge function processing)
CREATE POLICY "Service role can read icons"
ON storage.objects
FOR SELECT
TO service_role
USING (bucket_id = 'app-icons');

-- Create restrictive storage policies for app-bundles
-- Service role can upload bundles (via edge function)
CREATE POLICY "Service role can upload bundles"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'app-bundles');

-- Service role can read bundles (for creating signed URLs)
CREATE POLICY "Service role can read bundles"
ON storage.objects
FOR SELECT
TO service_role
USING (bucket_id = 'app-bundles');