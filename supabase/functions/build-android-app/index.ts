import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BuildRequest {
  websiteUrl: string;
  appName: string;
  packageName: string;
  privacyPolicyUrl: string;
  themeColor: string;
  iconBase64?: string;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// Validate Play Store compliance
function validateBuildRequest(data: BuildRequest): ValidationResult {
  const errors: string[] = [];

  // Website URL validation
  if (!data.websiteUrl) {
    errors.push("Website URL is required");
  } else {
    try {
      new URL(data.websiteUrl);
    } catch {
      errors.push("Invalid website URL format");
    }
  }

  // App name validation
  if (!data.appName) {
    errors.push("App name is required");
  } else if (data.appName.length > 30) {
    errors.push("App name must be 30 characters or less");
  } else {
    const restrictedWords = ['google', 'android', 'official', 'facebook', 'instagram', 'whatsapp', 'tiktok', 'youtube'];
    const lowerName = data.appName.toLowerCase();
    for (const word of restrictedWords) {
      if (lowerName.includes(word)) {
        errors.push(`App name cannot contain "${word}"`);
        break;
      }
    }
  }

  // Package name validation
  if (!data.packageName) {
    errors.push("Package name is required");
  } else {
    const packagePattern = /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/;
    if (!packagePattern.test(data.packageName)) {
      errors.push("Package name must be in reverse-domain format (e.g., com.example.app)");
    }
    if (data.packageName.startsWith('com.google.') || data.packageName.startsWith('com.android.')) {
      errors.push("Package name cannot use restricted domains");
    }
  }

  // Privacy policy validation
  if (!data.privacyPolicyUrl) {
    errors.push("Privacy policy URL is required");
  } else {
    try {
      new URL(data.privacyPolicyUrl);
    } catch {
      errors.push("Invalid privacy policy URL format");
    }
  }

  // Theme color validation
  if (data.themeColor && !/^#[0-9A-Fa-f]{6}$/.test(data.themeColor)) {
    errors.push("Theme color must be a valid hex color (e.g., #22C55E)");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

// Check if website is reachable
async function checkWebsiteReachable(url: string): Promise<{ reachable: boolean; error?: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      headers: {
        'User-Agent': 'WebToApp-Validator/1.0'
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok && response.status !== 405) {
      return { reachable: false, error: `Website returned status ${response.status}` };
    }
    
    return { reachable: true };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { reachable: false, error: 'Website request timed out' };
    }
    return { reachable: false, error: 'Website is not reachable' };
  }
}

// Simulate Android build process (in production, this would trigger a Docker build)
async function simulateBuildProcess(
  supabase: any,
  buildId: string,
  data: BuildRequest
): Promise<{ success: boolean; downloadUrl?: string; error?: string }> {
  // Update status to building
  await supabase
    .from('app_builds')
    .update({ status: 'building' })
    .eq('id', buildId);

  // Simulate build steps with delays
  const buildSteps = [
    'Initializing build environment...',
    'Configuring Android SDK...',
    'Injecting app configuration...',
    'Compiling resources...',
    'Building app bundle...',
    'Signing with debug key...',
    'Finalizing bundle...'
  ];

  for (const step of buildSteps) {
    console.log(`Build ${buildId}: ${step}`);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // In production, this would:
  // 1. Spin up a Docker container with Android SDK
  // 2. Clone/load the Android WebView template
  // 3. Inject configuration (app name, package, URL, theme, icon)
  // 4. Run `./gradlew bundleRelease`
  // 5. Upload the .aab to storage
  // 6. Return the download URL

  // For now, we simulate success and return a placeholder
  // The actual .aab generation requires a Dockerized Android build environment
  
  const simulatedAabPath = `builds/${buildId}/${data.packageName}.aab`;
  
  // Create a placeholder file in storage (in production, this would be the real .aab)
  const placeholderContent = new TextEncoder().encode(
    `Android App Bundle Placeholder\n` +
    `Build ID: ${buildId}\n` +
    `App Name: ${data.appName}\n` +
    `Package: ${data.packageName}\n` +
    `Website: ${data.websiteUrl}\n` +
    `Theme: ${data.themeColor}\n` +
    `Generated: ${new Date().toISOString()}\n\n` +
    `NOTE: This is a simulated build. In production, this would be a real .aab file ` +
    `generated by a Dockerized Android build environment.`
  );

  const { error: uploadError } = await supabase.storage
    .from('app-bundles')
    .upload(simulatedAabPath, placeholderContent, {
      contentType: 'application/octet-stream',
      upsert: true
    });

  if (uploadError) {
    console.error('Upload error:', uploadError);
    return { success: false, error: 'Failed to upload build artifact' };
  }

  const { data: urlData } = supabase.storage
    .from('app-bundles')
    .getPublicUrl(simulatedAabPath);

  return {
    success: true,
    downloadUrl: urlData.publicUrl
  };
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    if (req.method === 'POST') {
      const body: BuildRequest = await req.json();

      // Validate request
      const validation = validateBuildRequest(body);
      if (!validation.valid) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            errors: validation.errors 
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Check website reachability
      const websiteCheck = await checkWebsiteReachable(body.websiteUrl);
      if (!websiteCheck.reachable) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            errors: [websiteCheck.error || 'Website is not reachable'] 
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Upload icon if provided
      let iconUrl: string | null = null;
      if (body.iconBase64) {
        const iconBuffer = Uint8Array.from(atob(body.iconBase64), c => c.charCodeAt(0));
        const iconPath = `icons/${crypto.randomUUID()}.png`;
        
        const { error: iconError } = await supabase.storage
          .from('app-icons')
          .upload(iconPath, iconBuffer, {
            contentType: 'image/png',
            upsert: true
          });

        if (!iconError) {
          const { data: iconUrlData } = supabase.storage
            .from('app-icons')
            .getPublicUrl(iconPath);
          iconUrl = iconUrlData.publicUrl;
        }
      }

      // Create build record
      const { data: buildRecord, error: insertError } = await supabase
        .from('app_builds')
        .insert({
          website_url: body.websiteUrl,
          app_name: body.appName,
          package_name: body.packageName,
          privacy_policy_url: body.privacyPolicyUrl,
          theme_color: body.themeColor,
          icon_url: iconUrl,
          status: 'pending',
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
        })
        .select()
        .single();

      if (insertError) {
        console.error('Insert error:', insertError);
        return new Response(
          JSON.stringify({ 
            success: false, 
            errors: ['Failed to create build record'] 
          }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      // Start build process (async simulation)
      const buildResult = await simulateBuildProcess(supabase, buildRecord.id, body);

      if (buildResult.success) {
        // Update build record with success
        await supabase
          .from('app_builds')
          .update({
            status: 'completed',
            download_url: buildResult.downloadUrl
          })
          .eq('id', buildRecord.id);

        return new Response(
          JSON.stringify({
            success: true,
            buildId: buildRecord.id,
            downloadUrl: buildResult.downloadUrl,
            message: 'Build completed successfully'
          }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      } else {
        // Update build record with failure
        await supabase
          .from('app_builds')
          .update({
            status: 'failed',
            error_message: buildResult.error
          })
          .eq('id', buildRecord.id);

        return new Response(
          JSON.stringify({
            success: false,
            buildId: buildRecord.id,
            errors: [buildResult.error]
          }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    // GET request - check build status
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const buildId = url.searchParams.get('buildId');

      if (!buildId) {
        return new Response(
          JSON.stringify({ error: 'Build ID is required' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      const { data: build, error } = await supabase
        .from('app_builds')
        .select('*')
        .eq('id', buildId)
        .single();

      if (error || !build) {
        return new Response(
          JSON.stringify({ error: 'Build not found' }),
          { 
            status: 404, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      return new Response(
        JSON.stringify(build),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        errors: ['Internal server error'] 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
