import { DEFAULT_ADMIN_EMAIL } from '@/lib/admin-auth';

export interface ServerEnvConfig {
  mongodbUri: string;
  clerkSecretKey: string;
  clerkPublishableKey: string;
  adminClerkUserId: string;
  adminEmail: string;
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
}

export function parseCloudinaryUrl(rawUrl: string): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'cloudinary:') return null;
    const cloudName = decodeURIComponent(parsed.hostname || '').trim();
    const apiKey = decodeURIComponent(parsed.username || '').trim();
    const apiSecret = decodeURIComponent(parsed.password || '').trim();
    if (!cloudName || !apiKey || !apiSecret) return null;
    return { cloudName, apiKey, apiSecret };
  } catch {
    return null;
  }
}

export function getServerEnv(): ServerEnvConfig {
  const fromUrl = parseCloudinaryUrl(process.env.CLOUDINARY_URL || '');

  const cloudinaryCloudName = (
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    fromUrl?.cloudName ||
    ''
  ).trim();
  const cloudinaryApiKey = (process.env.CLOUDINARY_API_KEY || fromUrl?.apiKey || '').trim();
  const cloudinaryApiSecret = (
    process.env.CLOUDINARY_API_SECRET ||
    fromUrl?.apiSecret ||
    ''
  ).trim();

  return {
    mongodbUri: (process.env.MONGODB_URI || '').trim(),
    clerkSecretKey: (process.env.CLERK_SECRET_KEY || '').trim(),
    clerkPublishableKey: (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '').trim(),
    adminClerkUserId: (process.env.ADMIN_CLERK_USER_ID || '').trim(),
    adminEmail: (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim(),
    cloudinaryCloudName,
    cloudinaryApiKey,
    cloudinaryApiSecret,
  };
}

export function isMongoConfigured(): boolean {
  return Boolean(getServerEnv().mongodbUri);
}

export function isClerkServerConfigured(): boolean {
  const { clerkSecretKey, clerkPublishableKey } = getServerEnv();
  return Boolean(clerkSecretKey && clerkPublishableKey);
}

export function isCloudinaryConfigured(): boolean {
  const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = getServerEnv();
  return Boolean(cloudinaryCloudName && cloudinaryApiKey && cloudinaryApiSecret);
}
