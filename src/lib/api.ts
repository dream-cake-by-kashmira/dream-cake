import type {
  AdminDashboardResponse,
  AdminProductsResponse,
  CakeFlavorOption,
  CakeItemType,
  CakeProduct,
  CakeToppingOption,
  CakeVariantOption,
  PublicProductsResponse,
} from './types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string' && data.error
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export async function fetchPublicProducts(params?: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}): Promise<PublicProductsResponse> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.category && params.category !== 'All') query.set('category', params.category);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));

  const qs = query.toString();
  const url = `/api/products${qs ? `?${qs}` : ''}`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: params?.signal,
      cache: 'no-store',
    });
    return await parseJsonResponse<PublicProductsResponse>(res);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      'Unable to reach the cake catalogue right now. Please try again in a moment.',
      0
    );
  }
}

export async function fetchFeaturedProducts(): Promise<CakeProduct[]> {
  const res = await fetch('/api/products/featured', {
    method: 'GET',
    cache: 'no-store',
  });
  const data = await parseJsonResponse<{ products: CakeProduct[] }>(res);
  return data.products || [];
}

export async function fetchProductBySlug(slug: string): Promise<CakeProduct | null> {
  const res = await fetch(`/api/products/${encodeURIComponent(slug)}`, {
    method: 'GET',
    cache: 'no-store',
  });

  if (res.status === 404) {
    return null;
  }

  const data = await parseJsonResponse<{ product: CakeProduct }>(res);
  return data.product || null;
}

export async function fetchAdminDashboard(token?: string | null): Promise<AdminDashboardResponse> {
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch('/api/admin/dashboard', {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  return parseJsonResponse<AdminDashboardResponse>(res);
}

export async function fetchAdminProducts(
  token?: string | null,
  params?: { search?: string; category?: string; availability?: string }
): Promise<AdminProductsResponse> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.category && params.category !== 'All') query.set('category', params.category);
  if (params?.availability && params.availability !== 'all') {
    query.set('availability', params.availability);
  }
  const qs = query.toString();

  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`/api/admin/products${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  return parseJsonResponse<AdminProductsResponse>(res);
}

export function uploadCakeImage(
  token: string | null | undefined,
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ imageUrl: string; cloudinaryPublicId: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload');
    xhr.withCredentials = true;
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    });

    xhr.addEventListener('load', () => {
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(xhr.responseText || '{}');
      } catch {
        body = {};
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        if (onProgress) onProgress(100);
        resolve({
          imageUrl: String(body.imageUrl || ''),
          cloudinaryPublicId: String(body.cloudinaryPublicId || ''),
        });
      } else {
        const msg =
          typeof body.error === 'string' && body.error
            ? body.error
            : `Image upload failed (${xhr.status})`;
        reject(new ApiError(msg, xhr.status));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new ApiError('Network error while uploading image.', 0));
    });

    const formData = new FormData();
    formData.append('image', file);
    xhr.send(formData);
  });
}

export interface ProductPayload {
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  imageUrl: string;
  cloudinaryPublicId: string;
  category: string;
  itemType?: CakeItemType;
  isAvailable: boolean;
  isFeatured: boolean;
  allowsCustomName?: boolean;
  variants?: CakeVariantOption[];
  flavors?: CakeFlavorOption[];
  toppings?: CakeToppingOption[];
}

export async function createAdminProduct(
  token: string | null | undefined,
  payload: ProductPayload
): Promise<CakeProduct> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/admin/products', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ product: CakeProduct }>(res);
  return data.product;
}

export async function updateAdminProduct(
  token: string | null | undefined,
  id: string,
  payload: Partial<ProductPayload>
): Promise<CakeProduct> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ product: CakeProduct }>(res);
  return data.product;
}

export async function deleteAdminProduct(
  token: string | null | undefined,
  id: string
): Promise<void> {
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers,
  });
  await parseJsonResponse<{ message: string }>(res);
}
