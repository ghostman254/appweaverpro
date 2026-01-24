import { z } from 'zod';

// Restricted keywords that violate Play Store policies
const RESTRICTED_KEYWORDS = [
  'google',
  'android',
  'play',
  'official',
  'facebook',
  'instagram',
  'whatsapp',
  'twitter',
  'tiktok',
  'snapchat',
  'youtube',
  'netflix',
  'spotify',
  'amazon',
  'microsoft',
  'apple',
  'samsung',
];

// Validate URL is properly formatted
const urlSchema = z.string().url('Please enter a valid URL').refine(
  (url) => url.startsWith('http://') || url.startsWith('https://'),
  'URL must start with http:// or https://'
);

// Validate app name follows Play Store guidelines
const appNameSchema = z
  .string()
  .min(2, 'App name must be at least 2 characters')
  .max(30, 'App name must be 30 characters or less')
  .refine(
    (name) => !RESTRICTED_KEYWORDS.some((keyword) => name.toLowerCase().includes(keyword)),
    'App name contains restricted keywords that may violate Play Store policies'
  )
  .refine(
    (name) => /^[a-zA-Z0-9\s\-_.]+$/.test(name),
    'App name can only contain letters, numbers, spaces, hyphens, underscores, and periods'
  );

// Validate package name follows Android conventions
const packageNameSchema = z
  .string()
  .min(5, 'Package name is too short')
  .max(150, 'Package name is too long')
  .regex(
    /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/,
    'Package name must be in reverse domain format (e.g., com.example.app)'
  )
  .refine(
    (name) => !RESTRICTED_KEYWORDS.some((keyword) => name.toLowerCase().includes(keyword)),
    'Package name contains restricted keywords'
  );

// Main form schema
export const appFormSchema = z.object({
  websiteUrl: urlSchema,
  appName: appNameSchema,
  packageName: packageNameSchema,
  privacyPolicyUrl: urlSchema,
  themeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Please select a valid color'),
  appIcon: z
    .instanceof(File)
    .refine((file) => file.type === 'image/png', 'App icon must be a PNG file')
    .refine((file) => file.size <= 5 * 1024 * 1024, 'App icon must be less than 5MB')
    .nullable()
    .optional(),
});

export type AppFormData = z.infer<typeof appFormSchema>;

// Restricted package prefixes
const RESTRICTED_PACKAGE_PREFIXES = [
  'com.google',
  'com.android',
  'com.facebook',
  'com.instagram',
  'com.whatsapp',
  'com.twitter',
  'com.tiktok',
  'com.snapchat',
  'com.youtube',
  'com.netflix',
  'com.spotify',
  'com.amazon',
  'com.microsoft',
  'com.apple',
  'com.samsung',
];

// Sanitize a string to be a valid package segment
function sanitizePackageSegment(str: string): string {
  // Remove all non-alphanumeric characters, convert to lowercase
  let sanitized = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  // Must start with a letter - if it starts with a number, prefix with 'a'
  if (/^[0-9]/.test(sanitized)) {
    sanitized = 'a' + sanitized;
  }
  
  // If empty, return a default
  if (!sanitized) {
    return 'app';
  }
  
  // Limit length
  return sanitized.slice(0, 20);
}

// Generate suggested package name from website URL - Play Store compliant
export function generatePackageName(url: string, appName: string): string {
  try {
    const parsedUrl = new URL(url);
    let hostname = parsedUrl.hostname.toLowerCase();
    
    // Remove www. prefix
    hostname = hostname.replace(/^www\./, '');
    
    // Split domain into parts and reverse for package name
    const domainParts = hostname.split('.').reverse();
    
    // Sanitize each domain part
    const sanitizedParts = domainParts
      .map(sanitizePackageSegment)
      .filter(part => part.length > 0);
    
    // Ensure we have at least 2 parts for valid package name
    if (sanitizedParts.length < 2) {
      sanitizedParts.unshift('com');
    }
    
    // Add app name as final segment
    const sanitizedAppName = sanitizePackageSegment(appName);
    sanitizedParts.push(sanitizedAppName);
    
    // Build package name
    let packageName = sanitizedParts.join('.');
    
    // Check if it starts with a restricted prefix and fix it
    for (const restricted of RESTRICTED_PACKAGE_PREFIXES) {
      if (packageName.startsWith(restricted + '.')) {
        // Replace the restricted company domain with 'app'
        packageName = packageName.replace(restricted, 'app.' + sanitizedParts[1]);
        break;
      }
    }
    
    // Final validation - ensure at least 2 segments
    const finalParts = packageName.split('.');
    if (finalParts.length < 2) {
      return 'com.app.' + sanitizedAppName;
    }
    
    return packageName;
  } catch {
    // Fallback using just app name
    const sanitizedAppName = sanitizePackageSegment(appName || 'myapp');
    return 'com.app.' + sanitizedAppName;
  }
}

// Check if package name is Play Store acceptable
export function isPackageNameValid(packageName: string): { valid: boolean; error?: string } {
  // Must have at least 2 segments
  const parts = packageName.split('.');
  if (parts.length < 2) {
    return { valid: false, error: 'Package name must have at least two segments (e.g., com.example)' };
  }
  
  // Each segment must start with a letter and contain only lowercase letters, numbers, underscores
  for (const part of parts) {
    if (!/^[a-z][a-z0-9_]*$/.test(part)) {
      return { valid: false, error: 'Each segment must start with a letter and contain only lowercase letters, numbers, and underscores' };
    }
  }
  
  // Cannot use restricted prefixes
  for (const restricted of RESTRICTED_PACKAGE_PREFIXES) {
    if (packageName.startsWith(restricted + '.')) {
      return { valid: false, error: `Cannot use restricted prefix "${restricted}"` };
    }
  }
  
  // Length check
  if (packageName.length < 5) {
    return { valid: false, error: 'Package name is too short' };
  }
  if (packageName.length > 150) {
    return { valid: false, error: 'Package name is too long' };
  }
  
  return { valid: true };
}

// Validate image dimensions
export async function validateImageDimensions(
  file: File,
  requiredWidth: number,
  requiredHeight: number
): Promise<{ valid: boolean; width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve({
        valid: img.width === requiredWidth && img.height === requiredHeight,
        width: img.width,
        height: img.height,
      });
    };
    img.onerror = () => {
      resolve({ valid: false, width: 0, height: 0 });
    };
    img.src = URL.createObjectURL(file);
  });
}

// Check if URL is reachable
export async function checkUrlReachable(url: string): Promise<boolean> {
  try {
    // In a real implementation, this would check via backend
    // For now, we just validate the URL format
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export const RESTRICTED_KEYWORDS_LIST = RESTRICTED_KEYWORDS;
