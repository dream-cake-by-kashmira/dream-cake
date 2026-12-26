export interface CakeVariantOption {
  label: string;
  price: number;
}

export interface CakeFlavorOption {
  name: string;
  priceDelta: number;
}

export interface CakeToppingOption {
  name: string;
  price: number;
}

export type CakeItemType = 'cake' | 'cupcake' | 'pastry' | 'bento' | 'other';

export interface CakeProduct {
  _id: string;
  name: string;
  slug: string;
  previousSlugs?: string[];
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
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicProductsResponse {
  products: CakeProduct[];
  categories: string[];
  pagination: PaginationMeta;
}

export interface AdminDashboardResponse {
  stats: {
    totalCakes: number;
    availableCakes: number;
    unavailableCakes: number;
    featuredCakes: number;
  };
  recentCakes: CakeProduct[];
}

export interface AdminProductsResponse {
  products: CakeProduct[];
  categories: string[];
}
