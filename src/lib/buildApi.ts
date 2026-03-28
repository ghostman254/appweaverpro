import { supabase } from "@/integrations/supabase/client";

export interface BuildRequest {
  websiteUrl: string;
  appName: string;
  packageName: string;
  privacyPolicyUrl: string;
  themeColor: string;
  iconBase64?: string;
  userId?: string;
}

export interface BuildResponse {
  success: boolean;
  buildId?: string;
  downloadUrl?: string;
  message?: string;
  errors?: string[];
  status?: 'pending' | 'building' | 'completed' | 'failed';
  mode?: 'simulated' | 'github';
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
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

  try {
    // Get current session for authorization
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.access_token) {
      console.error('No active session for build status check');
      return null;
    }

    const response = await fetch(
      `${supabaseUrl}/functions/v1/build-android-app?buildId=${buildId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
      }
    );

    if (!response.ok) {
      console.error('Failed to get build status:', response.status);
      return null;
    }

    return await response.json() as BuildStatus;
  } catch (error) {
    console.error('Error getting build status:', error);
    return null;
  }
}

// Download a build artifact through the authenticated proxy
export async function downloadBuildArtifact(buildId: string, type: 'aab' | 'apk' = 'aab'): Promise<void> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.access_token) {
    throw new Error('You must be signed in to download builds');
  }

  const url = `${supabaseUrl}/functions/v1/build-android-app?download=${buildId}&type=${type}`;
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Download failed (${response.status})`);
  }

  // Trigger browser download from the response blob
  const blob = await response.blob();
  const filename = `app-release.${type}`;
  const downloadUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(downloadUrl);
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

// Poll for build status until complete
export async function pollBuildStatus(
  buildId: string,
  onStatusUpdate: (status: BuildStatus) => void,
  intervalMs: number = 5000,
  maxAttempts: number = 120 // 10 minutes max
): Promise<BuildStatus | null> {
  let attempts = 0;

  return new Promise((resolve) => {
    const poll = async () => {
      attempts++;
      
      const status = await getBuildStatus(buildId);
      
      if (status) {
        onStatusUpdate(status);
        
        if (status.status === 'completed' || status.status === 'failed') {
          resolve(status);
          return;
        }
      }

      if (attempts >= maxAttempts) {
        resolve(null);
        return;
      }

      setTimeout(poll, intervalMs);
    };

    poll();
  });
}
