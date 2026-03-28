import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { crypto } from "https://deno.land/std@0.208.0/crypto/mod.ts";
import { encodeHex } from "https://deno.land/std@0.208.0/encoding/hex.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Verify HMAC signature from GitHub callback
async function verifySignature(payload: string, signature: string | null): Promise<boolean> {
  const secret = Deno.env.get('CALLBACK_SECRET');
  if (!secret) {
    console.error('CALLBACK_SECRET not configured');
    return false;
  }

  if (!signature || !signature.startsWith('sha256=')) {
    console.error('Invalid or missing signature header');
    return false;
  }

  const providedHash = signature.slice(7); // Remove 'sha256=' prefix
  
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signatureBytes = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const expectedHash = encodeHex(new Uint8Array(signatureBytes));
  
  // Constant-time comparison to prevent timing attacks
  if (providedHash.length !== expectedHash.length) {
    return false;
  }
  
  let result = 0;
  for (let i = 0; i < providedHash.length; i++) {
    result |= providedHash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  
  return result === 0;
}

interface BuildRequest {
  websiteUrl: string;
  appName: string;
  packageName: string;
  privacyPolicyUrl: string;
  themeColor: string;
  iconBase64?: string;
  userId?: string;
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
    const packagePattern = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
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

// Check if GitHub integration is configured
function isGitHubConfigured(): boolean {
  const githubToken = Deno.env.get('GITHUB_TOKEN');
  const repoOwner = Deno.env.get('GITHUB_REPO_OWNER');
  const repoName = Deno.env.get('GITHUB_REPO_NAME');
  return !!(githubToken && repoOwner && repoName);
}

// Trigger GitHub Actions workflow
async function triggerGitHubBuild(
  buildId: string,
  data: BuildRequest,
  iconUrl: string | null,
  callbackUrl: string
): Promise<{ success: boolean; error?: string }> {
  const githubToken = Deno.env.get('GITHUB_TOKEN');
  const repoOwner = Deno.env.get('GITHUB_REPO_OWNER');
  const repoName = Deno.env.get('GITHUB_REPO_NAME');

  console.log('GitHub config check:', {
    hasToken: !!githubToken,
    tokenPrefix: githubToken?.substring(0, 10) + '...',
    repoOwner,
    repoName
  });

  if (!githubToken || !repoOwner || !repoName) {
    return { success: false, error: 'GitHub integration not configured' };
  }

  const workflowUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/actions/workflows/build-android-app.yml/dispatches`;
  console.log('Workflow URL:', workflowUrl);

  try {
    const response = await fetch(workflowUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${githubToken}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ref: 'main',
        inputs: {
          build_id: buildId,
          website_url: data.websiteUrl,
          app_name: data.appName,
          package_name: data.packageName,
          privacy_policy_url: data.privacyPolicyUrl,
          theme_color: data.themeColor,
          icon_url: iconUrl || '',
          callback_url: callbackUrl,
        },
      }),
    });

    if (response.status === 204) {
      return { success: true };
    }

    const errorText = await response.text();
    console.error('GitHub API error:', response.status, errorText);
    return { success: false, error: `GitHub API returned ${response.status}` };
  } catch (error) {
    console.error('GitHub trigger error:', error);
    return { success: false, error: 'Failed to trigger GitHub workflow' };
  }
}

// Simulated build process (for demo/development mode)
async function simulateBuildProcess(
  supabase: any,
  buildId: string,
  data: BuildRequest
): Promise<{ success: boolean; downloadUrl?: string; error?: string }> {
  console.log(`Starting simulated build for ${buildId}`);
  
  // Update status to building
  await supabase
    .from('app_builds')
    .update({ status: 'building' })
    .eq('id', buildId);

  // Simulate build time (shorter for demo)
  await new Promise(resolve => setTimeout(resolve, 3000));

  // Create a demo AAB info file
  const buildInfo = `Android App Bundle Build Info
================================
Build ID: ${buildId}
App Name: ${data.appName}
Package: ${data.packageName}
Website: ${data.websiteUrl}
Privacy Policy: ${data.privacyPolicyUrl}
Theme Color: ${data.themeColor}
Generated: ${new Date().toISOString()}

STATUS: SIMULATED BUILD
================================
This is a simulated build for demonstration purposes.

To generate real .aab files, you need to:
1. Connect this project to GitHub
2. Push the code (including .github/workflows/build-android-app.yml)
3. Set the GITHUB_TOKEN, GITHUB_REPO_OWNER, and GITHUB_REPO_NAME secrets
4. The workflow will build real Android App Bundles

For now, this demonstrates the complete flow:
✓ Form validation
✓ Play Store compliance checks
✓ Website reachability verification
✓ Build job tracking
✓ Progress monitoring
✓ Download delivery
`;

  const buildInfoBytes = new TextEncoder().encode(buildInfo);
  const filePath = `builds/${buildId}/${data.packageName}-build-info.txt`;

  const { error: uploadError } = await supabase.storage
    .from('app-bundles')
    .upload(filePath, buildInfoBytes, {
      contentType: 'text/plain',
      upsert: true
    });

  if (uploadError) {
    console.error('Upload error:', uploadError);
    return { success: false, error: 'Failed to upload build artifact' };
  }

  // Create signed URL for secure download (valid for 24 hours)
  const { data: signedData, error: signError } = await supabase.storage
    .from('app-bundles')
    .createSignedUrl(filePath, 86400); // 24 hours

  if (signError || !signedData) {
    console.error('Failed to create signed URL:', signError);
    return { success: false, error: 'Failed to generate download link' };
  }

  return {
    success: true,
    downloadUrl: signedData.signedUrl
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
    const url = new URL(req.url);

    // Handle build status callback from GitHub Actions
    if (req.method === 'POST' && url.pathname.endsWith('/callback')) {
      // Get the raw body for signature verification
      const bodyText = await req.text();
      const signature = req.headers.get('X-Signature');
      
      // Verify HMAC signature
      const isValid = await verifySignature(bodyText, signature);
      if (!isValid) {
        console.error('Invalid callback signature');
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { 
            status: 401, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      
      const { build_id, status, download_url, error_step, error_excerpt } = JSON.parse(bodyText);
      
      const updateData: Record<string, unknown> = {
        status: status === 'success' ? 'completed' : 'failed',
        updated_at: new Date().toISOString(),
      };
      
      if (download_url) {
        updateData.download_url = download_url;
      }
      
      if (status !== 'success') {
        // Build a detailed error message with step name and excerpt
        let errorMessage = 'Build failed';
        if (error_step) {
          errorMessage = `Build failed at step: ${error_step}`;
        }
        if (error_excerpt) {
          // Limit excerpt length for storage
          const truncatedExcerpt = error_excerpt.substring(0, 500);
          errorMessage += `\n\nDetails: ${truncatedExcerpt}`;
        }
        updateData.error_message = errorMessage;
      }

      await supabase
        .from('app_builds')
        .update(updateData)
        .eq('id', build_id);

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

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

      // Rate limiting: Check if user has exceeded build limit (5 builds per hour)
      if (body.userId) {
        const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
        const { count, error: countError } = await supabase
          .from('app_builds')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', body.userId)
          .gte('created_at', oneHourAgo);

        if (!countError && count !== null && count >= 5) {
          return new Response(
            JSON.stringify({ 
              success: false, 
              errors: ['Rate limit exceeded. Maximum 5 builds per hour. Please try again later.'] 
            }),
            { 
              status: 429, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }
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
          user_id: body.userId || null,
          status: 'pending',
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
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

      // Check if GitHub is configured - if not, use simulated build
      if (!isGitHubConfigured()) {
        console.log('GitHub not configured, using simulated build mode');
        
        const buildResult = await simulateBuildProcess(supabase, buildRecord.id, body);
        
        if (buildResult.success) {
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
              message: 'Build completed (demo mode)',
              status: 'completed',
              mode: 'simulated'
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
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
              errors: [buildResult.error || 'Build failed']
            }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }
      }

      // GitHub is configured - trigger the real build
      const callbackUrl = `${supabaseUrl}/functions/v1/build-android-app/callback`;
      const triggerResult = await triggerGitHubBuild(
        buildRecord.id,
        body,
        iconUrl,
        callbackUrl
      );

      if (triggerResult.success) {
        await supabase
          .from('app_builds')
          .update({ status: 'building' })
          .eq('id', buildRecord.id);

        return new Response(
          JSON.stringify({
            success: true,
            buildId: buildRecord.id,
            message: 'Build started. This may take 5-10 minutes.',
            status: 'building',
            mode: 'github'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } else {
        // GitHub trigger failed - fall back to simulated build
        console.log('GitHub trigger failed, falling back to simulated build');
        
        const buildResult = await simulateBuildProcess(supabase, buildRecord.id, body);
        
        if (buildResult.success) {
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
              message: 'Build completed (demo mode - GitHub workflow not found)',
              status: 'completed',
              mode: 'simulated'
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        } else {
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
              errors: [buildResult.error || 'Build failed']
            }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }
      }
    }

    // GET request - check build status or download artifact
    if (req.method === 'GET') {
      const buildId = url.searchParams.get('buildId');
      const downloadBuildId = url.searchParams.get('download');
      const fileType = url.searchParams.get('type') || 'aab'; // 'aab' or 'apk'

      // --- Download proxy endpoint ---
      if (downloadBuildId) {
        // Verify user authentication
        const authHeader = req.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
        if (claimsError || !claimsData?.claims) {
          return new Response(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const userId = claimsData.claims.sub;

        // Fetch build and verify ownership
        const { data: build, error: buildError } = await supabase
          .from('app_builds')
          .select('*')
          .eq('id', downloadBuildId)
          .eq('user_id', userId)
          .single();

        if (buildError || !build || !build.download_url) {
          return new Response(
            JSON.stringify({ error: 'Build not found or no download available' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // If the download URL is NOT a GitHub release URL, redirect directly (e.g. Supabase storage signed URLs)
        if (!build.download_url.includes('github.com')) {
          const targetUrl = fileType === 'apk' ? build.download_url.replace('.aab', '.apk') : build.download_url;
          return Response.redirect(targetUrl, 302);
        }

        // Proxy the download from private GitHub release
        const githubToken = Deno.env.get('GITHUB_TOKEN');
        if (!githubToken) {
          return new Response(
            JSON.stringify({ error: 'GitHub integration not configured for downloads' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Convert GitHub release URL to API URL
        // From: https://github.com/OWNER/REPO/releases/download/TAG/FILENAME
        // To:   https://api.github.com/repos/OWNER/REPO/releases/tags/TAG
        const ghUrlMatch = build.download_url.match(
          /github\.com\/([^/]+)\/([^/]+)\/releases\/download\/([^/]+)\/(.+)/
        );

        if (!ghUrlMatch) {
          return new Response(
            JSON.stringify({ error: 'Invalid download URL format' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const [, owner, repo, tag, originalFilename] = ghUrlMatch;
        const filename = fileType === 'apk' ? originalFilename.replace('.aab', '.apk') : originalFilename;

        // Get release by tag to find asset download URLs
        const releaseRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/releases/tags/${tag}`,
          {
            headers: {
              'Accept': 'application/vnd.github+json',
              'Authorization': `Bearer ${githubToken}`,
              'X-GitHub-Api-Version': '2022-11-28',
            },
          }
        );

        if (!releaseRes.ok) {
          console.error('Failed to fetch GitHub release:', releaseRes.status);
          return new Response(
            JSON.stringify({ error: 'Failed to fetch release from GitHub' }),
            { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const releaseData = await releaseRes.json();
        const asset = releaseData.assets?.find((a: any) => a.name === filename);

        if (!asset) {
          return new Response(
            JSON.stringify({ error: `Asset "${filename}" not found in release` }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Download the asset via GitHub API (streams through the edge function)
        const assetRes = await fetch(asset.url, {
          headers: {
            'Accept': 'application/octet-stream',
            'Authorization': `Bearer ${githubToken}`,
            'X-GitHub-Api-Version': '2022-11-28',
          },
        });

        if (!assetRes.ok || !assetRes.body) {
          return new Response(
            JSON.stringify({ error: 'Failed to download asset from GitHub' }),
            { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const contentType = fileType === 'apk' ? 'application/vnd.android.package-archive' : 'application/octet-stream';
        return new Response(assetRes.body, {
          headers: {
            ...corsHeaders,
            'Content-Type': contentType,
            'Content-Disposition': `attachment; filename="${filename}"`,
          },
        });
      }

      // --- Build status endpoint ---
      if (!buildId) {
        return new Response(
          JSON.stringify({ error: 'Build ID is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // SECURITY: Verify user authentication and ownership
      const authHeader = req.headers.get('Authorization');
      if (!authHeader?.startsWith('Bearer ')) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const token = authHeader.replace('Bearer ', '');
      const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
      if (claimsError || !claimsData?.claims) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const userId = claimsData.claims.sub;

      const { data: build, error } = await supabase
        .from('app_builds')
        .select('*')
        .eq('id', buildId)
        .eq('user_id', userId)
        .single();

      if (error || !build) {
        return new Response(
          JSON.stringify({ error: 'Build not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify(build),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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
