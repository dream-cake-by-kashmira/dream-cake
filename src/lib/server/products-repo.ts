import mongoose from 'mongoose';
import type { z } from 'zod';
import type {
  AdminDashboardResponse,
  AdminProductsResponse,
  CakeProduct,
  PublicProductsResponse,
} from '@/lib/types';
import { deleteCloudinaryImage } from './cloudinary';
import { connectDatabase } from './db';
import { isMongoConfigured } from './env';
import { ProductModel } from './product-model';
import {
  buildPublicProductFilter,
  escapeRegex,
  slugifyCakeName,
  type createProductSchema,
  type updateProductSchema,
} from './validation';

type CreateProductInput = z.infer<typeof createProductSchema>;
type UpdateProductInput = z.infer<typeof updateProductSchema>;

function serializeDoc(doc: Record<string, unknown>): CakeProduct {
  return {
    _id: String(doc._id || ''),
    name: String(doc.name || ''),
    slug: String(doc.slug || ''),
    previousSlugs: Array.isArray(doc.previousSlugs)
      ? doc.previousSlugs.map((s) => String(s))
      : undefined,
    shortDescription: String(doc.shortDescription || ''),
    description: String(doc.description || ''),
    price: Number(doc.price || 0),
    imageUrl: String(doc.imageUrl || ''),
    cloudinaryPublicId: String(doc.cloudinaryPublicId || ''),
    category: String(doc.category || 'Signature Cakes'),
    itemType: (doc.itemType as CakeProduct['itemType']) || 'cake',
    isAvailable: Boolean(doc.isAvailable ?? true),
    isFeatured: Boolean(doc.isFeatured ?? false),
    allowsCustomName: Boolean(doc.allowsCustomName ?? true),
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((v) => ({
          label: String((v as Record<string, unknown>).label || ''),
          price: Number((v as Record<string, unknown>).price || 0),
        }))
      : [],
    flavors: Array.isArray(doc.flavors)
      ? doc.flavors.map((f) => ({
          name: String((f as Record<string, unknown>).name || ''),
          priceDelta: Number((f as Record<string, unknown>).priceDelta || 0),
        }))
      : [],
    toppings: Array.isArray(doc.toppings)
      ? doc.toppings.map((t) => ({
          name: String((t as Record<string, unknown>).name || ''),
          price: Number((t as Record<string, unknown>).price || 0),
        }))
      : [],
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : String(doc.createdAt || new Date().toISOString()),
    updatedAt:
      doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : String(doc.updatedAt || new Date().toISOString()),
  };
}

export async function isMongoLive(): Promise<boolean> {
  if (!isMongoConfigured()) return false;
  return connectDatabase();
}

async function generateUniqueSlug(name: string, excludeId?: string): Promise<string> {
  const baseSlug = slugifyCakeName(name);
  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await ProductModel.exists(query);
    if (!existing) {
      return candidate;
    }
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

export async function listPublicProductsRepo(params?: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<PublicProductsResponse> {
  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const page = Math.max(1, params?.page || 1);
  const limit = Math.min(50, Math.max(1, params?.limit || 20));
  const skip = (page - 1) * limit;

  const filter = buildPublicProductFilter({
    search: params?.search,
    category: params?.category,
  });

  const [docs, total, categories] = await Promise.all([
    ProductModel.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ProductModel.countDocuments(filter),
    ProductModel.distinct('category', { isAvailable: true }),
  ]);

  return {
    products: docs.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    categories: categories.filter(Boolean).sort((a, b) => a.localeCompare(b)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getFeaturedProductsRepo(): Promise<CakeProduct[]> {
  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const docs = await ProductModel.find({ isAvailable: true, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(3)
    .lean();
  return docs.map((d) => serializeDoc(d as unknown as Record<string, unknown>));
}

export async function getPublicProductBySlugRepo(slug: string): Promise<CakeProduct | null> {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    decoded = slug;
  }
  const normalized = decoded.trim().toLowerCase();
  if (!normalized) return null;

  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const doc = await ProductModel.findOne({
    isAvailable: true,
    $or: [{ slug: normalized }, { previousSlugs: normalized }],
  }).lean();

  return doc ? serializeDoc(doc as unknown as Record<string, unknown>) : null;
}

export async function getAdminDashboardRepo(): Promise<AdminDashboardResponse> {
  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const [totalCakes, availableCakes, unavailableCakes, featuredCakes, recentDocs] =
    await Promise.all([
      ProductModel.countDocuments(),
      ProductModel.countDocuments({ isAvailable: true }),
      ProductModel.countDocuments({ isAvailable: false }),
      ProductModel.countDocuments({ isFeatured: true }),
      ProductModel.find().sort({ updatedAt: -1, createdAt: -1 }).limit(6).lean(),
    ]);

  return {
    stats: {
      totalCakes,
      availableCakes,
      unavailableCakes,
      featuredCakes,
    },
    recentCakes: recentDocs.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
  };
}

export async function listAdminProductsRepo(params?: {
  search?: string;
  category?: string;
  availability?: string;
}): Promise<AdminProductsResponse> {
  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const filter: Record<string, unknown> = {};

  if (params?.category && params.category.trim() && params.category.trim().toLowerCase() !== 'all') {
    filter.category = new RegExp(`^${escapeRegex(params.category.trim())}$`, 'i');
  }

  if (params?.availability === 'available') {
    filter.isAvailable = true;
  } else if (params?.availability === 'unavailable') {
    filter.isAvailable = false;
  }

  if (params?.search && params.search.trim()) {
    const cleanSearch = params.search.trim().slice(0, 100);
    const regex = new RegExp(escapeRegex(cleanSearch), 'i');
    filter.$or = [{ name: regex }, { shortDescription: regex }, { category: regex }];
  }

  const [docs, categories] = await Promise.all([
    ProductModel.find(filter).sort({ updatedAt: -1, createdAt: -1 }).lean(),
    ProductModel.distinct('category'),
  ]);

  return {
    products: docs.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
    categories: categories.filter(Boolean).sort((a, b) => a.localeCompare(b)),
  };
}

export async function createAdminProductRepo(input: CreateProductInput): Promise<CakeProduct> {
  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const slug = await generateUniqueSlug(input.name);
  const created = await ProductModel.create({
    ...input,
    slug,
    previousSlugs: [],
  });
  return serializeDoc(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateAdminProductRepo(
  id: string,
  input: UpdateProductInput
): Promise<CakeProduct | null> {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error('INVALID_OBJECT_ID');
  }

  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const existing = await ProductModel.findById(id);
  if (!existing) {
    return null;
  }

  const oldCloudinaryPublicId = existing.cloudinaryPublicId;
  const updates: Record<string, unknown> = { ...input };

  if (input.name && input.name !== existing.name) {
    const nextSlug = await generateUniqueSlug(input.name, id);
    updates.slug = nextSlug;
    if (nextSlug !== existing.slug) {
      updates.previousSlugs = Array.from(
        new Set([...(existing.previousSlugs || []), existing.slug])
      ).slice(-5);
    }
  }

  const updated = await ProductModel.findByIdAndUpdate(
    id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!updated) {
    return null;
  }

  if (
    input.cloudinaryPublicId &&
    oldCloudinaryPublicId &&
    input.cloudinaryPublicId !== oldCloudinaryPublicId
  ) {
    try {
      await deleteCloudinaryImage(oldCloudinaryPublicId);
    } catch (cleanupError) {
      console.warn('[admin/products PUT] Old Cloudinary cleanup failed:', cleanupError);
    }
  }

  return serializeDoc(updated as unknown as Record<string, unknown>);
}

export async function deleteAdminProductRepo(id: string): Promise<boolean> {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error('INVALID_OBJECT_ID');
  }

  if (!(await isMongoLive())) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const deleted = await ProductModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return false;
  }

  if (deleted.cloudinaryPublicId) {
    try {
      await deleteCloudinaryImage(String(deleted.cloudinaryPublicId));
    } catch (cleanupError) {
      console.warn('[admin/products DELETE] Cloudinary image deletion warning:', cleanupError);
    }
  }

  return true;
}
