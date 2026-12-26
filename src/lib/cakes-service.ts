import { fetchFeaturedProducts, fetchProductBySlug, fetchPublicProducts } from './api';
import type { CakeProduct, PublicProductsResponse } from './types';

export function filterAndPaginateCakes(
  cakes: CakeProduct[],
  params?: {
    search?: string;
    category?: string;
    page?: number;
    limit?: number;
  }
): PublicProductsResponse {
  const availableOnly = cakes.filter((cake) => cake.isAvailable);

  const categories = Array.from(
    new Set(availableOnly.map((cake) => cake.category).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const categoryFilter = params?.category?.trim();
  const searchFilter = params?.search?.trim().toLowerCase();

  const filtered = availableOnly.filter((cake) => {
    if (categoryFilter && categoryFilter !== 'All') {
      if (cake.category.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
    }
    if (searchFilter) {
      const haystack = `${cake.name} ${cake.shortDescription} ${cake.category}`.toLowerCase();
      if (!haystack.includes(searchFilter)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  const page = Math.max(1, params?.page || 1);
  const limit = Math.max(1, params?.limit || 20);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    products: sorted.slice(start, start + limit),
    categories,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export function findCakeBySlug(
  cakes: CakeProduct[],
  rawSlug: string,
  options?: { includeUnavailable?: boolean }
): CakeProduct | null {
  let decoded = rawSlug;
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    decoded = rawSlug;
  }

  const target = decoded.trim().toLowerCase();
  if (!target) return null;

  const pool = options?.includeUnavailable ? cakes : cakes.filter((c) => c.isAvailable);

  return (
    pool.find((c) => c.slug.toLowerCase() === target) ||
    pool.find((c) => c.previousSlugs?.some((prev) => prev.toLowerCase() === target)) ||
    null
  );
}

export async function getFeaturedCakes(): Promise<CakeProduct[]> {
  return fetchFeaturedProducts();
}

export async function getAvailableCakes(params?: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}): Promise<PublicProductsResponse> {
  return fetchPublicProducts(params);
}

export async function getCakeBySlug(slug: string): Promise<CakeProduct | null> {
  return fetchProductBySlug(slug);
}
