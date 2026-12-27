import type { CakeFlavorOption, CakeProduct, CakeToppingOption, CakeVariantOption } from './types';

export interface CakePriceSelection {
  variant?: CakeVariantOption | null;
  flavor?: CakeFlavorOption | null;
  toppings?: CakeToppingOption[];
}

export interface CakePriceBreakdown {
  basePrice: number;
  flavorDelta: number;
  toppingsTotal: number;
  totalPrice: number;
}

export function getStartingPrice(cake: Pick<CakeProduct, 'price' | 'variants'>): number {
  const validVariantPrices = (cake.variants || [])
    .map((v) => v.price)
    .filter((p) => Number.isFinite(p) && p >= 0);

  if (validVariantPrices.length > 0) {
    return Math.min(...validVariantPrices);
  }

  return Number.isFinite(cake.price) && cake.price >= 0 ? cake.price : 0;
}

export function adjustVariantPricesFromStartingPrice(
  variants: CakeVariantOption[],
  previousStartingPrice: number,
  nextStartingPrice: number
): CakeVariantOption[] {
  const priceDelta = Math.round(nextStartingPrice) - Math.round(previousStartingPrice);
  return variants.map((variant) => ({
    ...variant,
    price: Math.max(0, variant.price + priceDelta),
  }));
}

export function hasMultiplePrices(cake: Pick<CakeProduct, 'variants'>): boolean {
  const prices = new Set(
    (cake.variants || []).map((v) => v.price).filter((p) => Number.isFinite(p) && p >= 0)
  );
  return prices.size > 1;
}

export function calculateCakePrice(
  fallbackBasePrice: number,
  selection: CakePriceSelection
): CakePriceBreakdown {
  const rawBase = selection.variant ? selection.variant.price : fallbackBasePrice;
  const basePrice = Number.isFinite(rawBase) && rawBase >= 0 ? Math.round(rawBase) : 0;

  const rawFlavorDelta = selection.flavor ? selection.flavor.priceDelta : 0;
  const flavorDelta = Number.isFinite(rawFlavorDelta) ? Math.round(rawFlavorDelta) : 0;

  const toppingsTotal = (selection.toppings || []).reduce((sum, topping) => {
    const val = Number.isFinite(topping.price) && topping.price >= 0 ? topping.price : 0;
    return sum + Math.round(val);
  }, 0);

  const totalPrice = Math.max(0, basePrice + flavorDelta + toppingsTotal);

  return {
    basePrice,
    flavorDelta,
    toppingsTotal,
    totalPrice,
  };
}

export function sanitizeCustomCakeName(raw: string, maxLength = 40): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeCustomerInstructions(raw: string, maxLength = 250): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}
