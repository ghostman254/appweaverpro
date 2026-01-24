import { supabase } from "@/integrations/supabase/client";

export interface BuildRequest {
  websiteUrl: string;
  appName: string;
  packageName: string;
  privacyPolicyUrl: string;
  themeColor: string;
  iconBase64?: string;
}

export interface BuildResponse {
  success: boolean;
  buildId?: string;
  downloadUrl?: string;
  message?: string;
  errors?: string[];
}

export interface BuildStatus {
  id: string;
  website_url: string;
  app_name: string;
  package_name: string;
  privacy_policy_url: string;
  theme_color: string;
  icon_url: string | null;
  status: 'pending' | 'building' | 'completed' | 'failed';
  download_url: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  expires_at: string | null;
}

export async function startBuild(request: BuildRequest): Promise<BuildResponse> {
  const { data, error } = await supabase.functions.invoke('build-android-app', {
    body: request
  });

  if (error) {
    console.error('Build API error:', error);
    return {
      success: false,
      errors: [error.message || 'Failed to start build']
    };
  }

  return data as BuildResponse;
}

export async function getBuildStatus(buildId: string): Promise<BuildStatus | null> {
  const { data, error } = await supabase.functions.invoke('build-android-app', {
    body: null,
    method: 'GET',
  });

  // For GET requests, we need to use query params differently
  // Using direct fetch for GET with query params
  const { data: projectData } = await supabase.functions.invoke('build-android-app?buildId=' + buildId, {
    method: 'GET',
  });

  if (error) {
    console.error('Status API error:', error);
    return null;
  }

  return projectData as BuildStatus;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/png;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
