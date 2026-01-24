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

// Generate suggested package name from website URL
export function generatePackageName(url: string, appName: string): string {
  try {
    const hostname = new URL(url).hostname;
    const parts = hostname.replace('www.', '').split('.').reverse();
    const sanitizedAppName = appName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 20);
    
    return [...parts, sanitizedAppName || 'app'].join('.');
  } catch {
    return 'com.example.app';
  }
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
