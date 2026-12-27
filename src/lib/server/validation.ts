import { z } from 'zod';

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const variantOptionSchema = z.object({
  label: z.string().trim().min(1, 'Variant label is required').max(80),
  price: z.coerce.number().finite().min(0, 'Variant price must be 0 or greater'),
});

export const flavorOptionSchema = z.object({
  name: z.string().trim().min(1, 'Flavour name is required').max(80),
  priceDelta: z.coerce.number().finite().default(0),
});

export const toppingOptionSchema = z.object({
  name: z.string().trim().min(1, 'Topping name is required').max(80),
  price: z.coerce.number().finite().min(0, 'Topping price must be 0 or greater'),
});

export function isSafeImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (
    (trimmed.startsWith('/images/') || trimmed.startsWith('/assets/images/')) &&
    !trimmed.includes('..')
  ) {
    return true;
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 750_000;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Cake name must be at least 2 characters').max(140),
  shortDescription: z
    .string()
    .trim()
    .min(5, 'Short description must be at least 5 characters')
    .max(260),
  description: z.string().trim().max(4000).optional().default(''),
  price: z.coerce.number().finite().min(0, 'Price must be 0 or greater'),
  imageUrl: z
    .string()
    .trim()
    .refine(isSafeImageUrl, 'A valid http/https image URL or site image path is required'),
  cloudinaryPublicId: z.string().trim().min(1, 'Image identifier is required').max(300),
  category: z.string().trim().min(1).max(80).optional().default('Signature Cakes'),
  itemType: z.enum(['cake', 'cupcake', 'pastry', 'bento', 'other']).optional().default('cake'),
  isAvailable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  allowsCustomName: z.boolean().optional().default(true),
  variants: z.array(variantOptionSchema).max(20).optional().default([]),
  flavors: z.array(flavorOptionSchema).max(20).optional().default([]),
  toppings: z.array(toppingOptionSchema).max(30).optional().default([]),
});

export const updateProductSchema = z
  .object({
    name: z.string().trim().min(2, 'Cake name must be at least 2 characters').max(140),
    shortDescription: z
      .string()
      .trim()
      .min(5, 'Short description must be at least 5 characters')
      .max(260),
    description: z.string().trim().max(4000),
    price: z.coerce.number().finite().min(0, 'Price must be 0 or greater'),
    imageUrl: z
      .string()
      .trim()
      .refine(isSafeImageUrl, 'A valid http/https image URL or site image path is required'),
    cloudinaryPublicId: z.string().trim().min(1, 'Image identifier is required').max(300),
    category: z.string().trim().min(1).max(80),
    itemType: z.enum(['cake', 'cupcake', 'pastry', 'bento', 'other']),
    isAvailable: z.boolean(),
    isFeatured: z.boolean(),
    allowsCustomName: z.boolean(),
    variants: z.array(variantOptionSchema).max(20),
    flavors: z.array(flavorOptionSchema).max(20),
    toppings: z.array(toppingOptionSchema).max(30),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'At least one field must be provided for update');

export function slugifyCakeName(name: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);

  return base || 'custom-cake';
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildPublicProductFilter(params: {
  search?: unknown;
  category?: unknown;
}): Record<string, unknown> {
  const filter: Record<string, unknown> = { isAvailable: true };

  if (typeof params.category === 'string') {
    const cleanCategory = params.category.trim();
    if (cleanCategory && cleanCategory.toLowerCase() !== 'all') {
      filter.category = new RegExp(`^${escapeRegex(cleanCategory)}$`, 'i');
    }
  }

  if (typeof params.search === 'string') {
    const cleanSearch = params.search.trim().slice(0, 100);
    if (cleanSearch) {
      const regex = new RegExp(escapeRegex(cleanSearch), 'i');
      filter.$or = [{ name: regex }, { shortDescription: regex }, { category: regex }];
    }
  }

  return filter;
}

export function validateImageUpload(file: {
  mimetype?: string;
  size?: number;
  buffer?: Uint8Array;
}): { valid: true } | { valid: false; error: string } {
  if (
    !file.mimetype ||
    !ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])
  ) {
    return {
      valid: false,
      error: 'Only JPEG, PNG, and WebP images are allowed.',
    };
  }

  if (typeof file.size !== 'number' || file.size <= 0) {
    return { valid: false, error: 'Image file is empty.' };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'Image size must not exceed 5 MB.' };
  }

  if (file.buffer && file.buffer.length >= 12) {
    const b = file.buffer;
    const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    const isWebp =
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 &&
      b[8] === 0x57 &&
      b[9] === 0x45 &&
      b[10] === 0x42 &&
      b[11] === 0x50;

    if (!isJpeg && !isPng && !isWebp) {
      return {
        valid: false,
        error: 'File contents do not match a valid JPEG, PNG, or WebP image.',
      };
    }
  }

  return { valid: true };
}
