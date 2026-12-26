import type {
  CakeFlavorOption,
  CakeItemType,
  CakeToppingOption,
  CakeVariantOption,
} from './types';

export interface BakeryOptionLibrary {
  variants: CakeVariantOption[];
  flavors: CakeFlavorOption[];
  toppings: CakeToppingOption[];
}

export const BAKERY_OPTIONS_STORAGE_KEY = 'dream_cake_option_library_v1';
export const BAKERY_OPTIONS_CHANGE_EVENT = 'dream-cake-options-updated';

export const DEFAULT_OPTION_LIBRARY: BakeryOptionLibrary = {
  variants: [
    // Cake weights
    { label: '0.5 kg (6-8 servings)', price: 550 },
    { label: '1 kg (12-15 servings)', price: 1050 },
    { label: '1.5 kg (18-22 servings)', price: 1550 },
    { label: '2 kg (25-30 servings)', price: 2100 },
    // Bento
    { label: 'Bento Mini (250g)', price: 350 },
    // Cupcakes
    { label: 'Single Cupcake', price: 70 },
    { label: 'Box of 4 Cupcakes', price: 260 },
    { label: 'Box of 6 Cupcakes', price: 380 },
    { label: 'Box of 12 Cupcakes', price: 720 },
    // Pastries
    { label: 'Single Pastry (1 pc)', price: 85 },
    { label: 'Box of 2 Pastries', price: 165 },
    { label: 'Box of 4 Pastries', price: 320 },
    { label: 'Box of 6 Pastries', price: 470 },
  ],
  flavors: [
    { name: 'Vanilla', priceDelta: 0 },
    { name: 'Chocolate', priceDelta: 80 },
    { name: 'Chocolate Truffle', priceDelta: 120 },
    { name: 'Butterscotch', priceDelta: 60 },
    { name: 'Strawberry', priceDelta: 50 },
    { name: 'Pineapple', priceDelta: 40 },
    { name: 'Mango', priceDelta: 50 },
    { name: 'Red Velvet', priceDelta: 150 },
    { name: 'Black Forest', priceDelta: 70 },
    { name: 'Blueberry', priceDelta: 90 },
    { name: 'Rasmalai', priceDelta: 160 },
    { name: 'Rose Milk', priceDelta: 70 },
  ],
  toppings: [
    { name: 'Choco Chips Filling', price: 70 },
    { name: 'Fresh Red Roses', price: 120 },
    { name: 'Edible Sugar Pearls', price: 40 },
    { name: 'Gold Acrylic Birthday Topper', price: 60 },
    { name: 'Acrylic Ring Ceremony Topper', price: 100 },
    { name: 'Golden Butterflies (Set of 3)', price: 60 },
    { name: 'Nutella Drizzle', price: 90 },
    { name: 'Roasted Nuts Crunch', price: 80 },
    { name: 'Oreo Crumbles', price: 50 },
    { name: 'Rainbow Sprinkles', price: 30 },
    { name: 'White Chocolate Shavings', price: 70 },
  ],
};

export const ITEM_TYPE_PRESETS: Record<
  CakeItemType,
  {
    label: string;
    defaultCategory: string;
    variants: CakeVariantOption[];
    flavors: CakeFlavorOption[];
    toppings: CakeToppingOption[];
  }
> = {
  cake: {
    label: 'Celebration Cake',
    defaultCategory: 'Birthday Cakes',
    variants: [
      { label: '0.5 kg (6-8 servings)', price: 550 },
      { label: '1 kg (12-15 servings)', price: 1050 },
      { label: '1.5 kg (18-22 servings)', price: 1550 },
    ],
    flavors: [
      { name: 'Vanilla', priceDelta: 0 },
      { name: 'Butterscotch', priceDelta: 60 },
      { name: 'Strawberry', priceDelta: 50 },
      { name: 'Chocolate', priceDelta: 80 },
    ],
    toppings: [
      { name: 'Edible Sugar Pearls', price: 40 },
      { name: 'Choco Chips Filling', price: 70 },
      { name: 'Gold Acrylic Birthday Topper', price: 60 },
    ],
  },
  cupcake: {
    label: 'Cupcakes',
    defaultCategory: 'Cupcakes',
    variants: [
      { label: 'Box of 4 Cupcakes', price: 260 },
      { label: 'Box of 6 Cupcakes', price: 380 },
      { label: 'Box of 12 Cupcakes', price: 720 },
    ],
    flavors: [
      { name: 'Vanilla', priceDelta: 0 },
      { name: 'Chocolate', priceDelta: 40 },
      { name: 'Red Velvet', priceDelta: 80 },
      { name: 'Strawberry', priceDelta: 30 },
    ],
    toppings: [
      { name: 'Rainbow Sprinkles', price: 30 },
      { name: 'Nutella Drizzle', price: 60 },
      { name: 'Oreo Crumbles', price: 40 },
    ],
  },
  pastry: {
    label: 'Pastries / Slices',
    defaultCategory: 'Pastries',
    variants: [
      { label: 'Single Pastry (1 pc)', price: 85 },
      { label: 'Box of 2 Pastries', price: 165 },
      { label: 'Box of 4 Pastries', price: 320 },
    ],
    flavors: [
      { name: 'Chocolate Truffle', priceDelta: 20 },
      { name: 'Pineapple', priceDelta: 0 },
      { name: 'Butterscotch', priceDelta: 10 },
      { name: 'Black Forest', priceDelta: 15 },
    ],
    toppings: [
      { name: 'Choco Chips Filling', price: 25 },
      { name: 'Roasted Nuts Crunch', price: 35 },
      { name: 'White Chocolate Shavings', price: 30 },
    ],
  },
  bento: {
    label: 'Bento / Mini Cake',
    defaultCategory: 'Bento & Mini Cakes',
    variants: [
      { label: 'Bento Mini (250g)', price: 350 },
      { label: '0.5 kg (6-8 servings)', price: 580 },
    ],
    flavors: [
      { name: 'Vanilla', priceDelta: 0 },
      { name: 'Chocolate', priceDelta: 60 },
      { name: 'Strawberry', priceDelta: 40 },
      { name: 'Butterscotch', priceDelta: 50 },
    ],
    toppings: [
      { name: 'Rainbow Sprinkles', price: 30 },
      { name: 'Choco Chips Filling', price: 50 },
    ],
  },
  other: {
    label: 'Custom Bake / Treat',
    defaultCategory: 'Signature Cakes',
    variants: [{ label: 'Standard Pack', price: 450 }],
    flavors: [
      { name: 'Vanilla', priceDelta: 0 },
      { name: 'Chocolate', priceDelta: 60 },
    ],
    toppings: [{ name: 'Edible Sugar Pearls', price: 40 }],
  },
};

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function readBakeryOptionLibrary(): BakeryOptionLibrary {
  if (!canUseStorage()) {
    return DEFAULT_OPTION_LIBRARY;
  }
  try {
    const raw = window.localStorage.getItem(BAKERY_OPTIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_OPTION_LIBRARY;
    const parsed = JSON.parse(raw) as Partial<BakeryOptionLibrary>;
    return {
      variants: Array.isArray(parsed.variants) ? parsed.variants : DEFAULT_OPTION_LIBRARY.variants,
      flavors: Array.isArray(parsed.flavors) ? parsed.flavors : DEFAULT_OPTION_LIBRARY.flavors,
      toppings: Array.isArray(parsed.toppings) ? parsed.toppings : DEFAULT_OPTION_LIBRARY.toppings,
    };
  } catch {
    return DEFAULT_OPTION_LIBRARY;
  }
}

export function writeBakeryOptionLibrary(library: BakeryOptionLibrary): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(BAKERY_OPTIONS_STORAGE_KEY, JSON.stringify(library));
  window.dispatchEvent(new Event(BAKERY_OPTIONS_CHANGE_EVENT));
}

export function resetBakeryOptionLibrary(): BakeryOptionLibrary {
  if (canUseStorage()) {
    window.localStorage.removeItem(BAKERY_OPTIONS_STORAGE_KEY);
    window.dispatchEvent(new Event(BAKERY_OPTIONS_CHANGE_EVENT));
  }
  return DEFAULT_OPTION_LIBRARY;
}
