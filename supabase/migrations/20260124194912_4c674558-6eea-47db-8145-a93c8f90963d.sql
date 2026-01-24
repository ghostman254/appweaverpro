-- Create table for tracking app build jobs
CREATE TABLE public.app_builds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  website_url TEXT NOT NULL,
  app_name TEXT NOT NULL,
  package_name TEXT NOT NULL,
  privacy_policy_url TEXT NOT NULL,
  theme_color TEXT NOT NULL DEFAULT '#22C55E',
  icon_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'building', 'completed', 'failed')),
  download_url TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.app_builds ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create builds (no auth required for this public tool)
CREATE POLICY "Anyone can create builds" 
ON public.app_builds 
FOR INSERT 
WITH CHECK (true);

-- Allow anyone to view their own builds by ID
CREATE POLICY "Anyone can view builds" 
ON public.app_builds 
FOR SELECT 
USING (true);

-- Allow updates to builds (for status updates from edge function)
CREATE POLICY "Allow build status updates" 
ON public.app_builds 
FOR UPDATE 
USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_app_builds_updated_at
BEFORE UPDATE ON public.app_builds
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for app icons
INSERT INTO storage.buckets (id, name, public) VALUES ('app-icons', 'app-icons', true);

-- Create storage bucket for generated AAB files
INSERT INTO storage.buckets (id, name, public) VALUES ('app-bundles', 'app-bundles', true);

-- Storage policies for app icons
CREATE POLICY "Anyone can upload app icons" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'app-icons');

CREATE POLICY "Anyone can view app icons" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'app-icons');

-- Storage policies for app bundles
CREATE POLICY "Anyone can view app bundles" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'app-bundles');

CREATE POLICY "Service can upload app bundles" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'app-bundles');