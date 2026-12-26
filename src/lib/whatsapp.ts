import { siteConfig } from './config';

export function sanitizeWhatsAppNumber(rawNumber: string): string {
  return rawNumber.replace(/[^\d]/g, '');
}

export function formatInrPrice(price: number): string {
  const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safePrice);
}

export interface WhatsAppCakeOrderInput {
  name: string;
  price: number;
  imageUrl: string;
  variantLabel?: string;
  flavorName?: string;
  customName?: string;
  toppings?: Array<{ name: string; price: number }>;
  customerInstructions?: string;
  pickupLocation?: string;
}

export function buildWhatsAppOrderMessage(cake: WhatsAppCakeOrderInput): string {
  const formattedPrice = Number.isFinite(cake.price) ? Math.round(cake.price) : 0;
  const location = cake.pickupLocation || siteConfig.pickupLocation;

  const lines: string[] = [
    'Hello! I am interested in ordering a cake / bakery item.',
    '',
    `Item: ${cake.name}`,
  ];

  if (cake.variantLabel) {
    lines.push(`Weight / Pack: ${cake.variantLabel}`);
  }
  if (cake.flavorName) {
    lines.push(`Flavour: ${cake.flavorName}`);
  }
  if (cake.customName && cake.customName.trim()) {
    lines.push(`Name / Card Text: ${cake.customName.trim()}`);
  }
  if (cake.toppings && cake.toppings.length > 0) {
    const toppingsText = cake.toppings
      .map((t) => (t.price > 0 ? `${t.name} (+₹${Math.round(t.price)})` : t.name))
      .join(', ');
    lines.push(`Toppings / Add-ons: ${toppingsText}`);
  }
  if (cake.customerInstructions && cake.customerInstructions.trim()) {
    lines.push(`Special Instructions: ${cake.customerInstructions.trim()}`);
  }

  lines.push(`Estimated Price: ₹${formattedPrice}`);
  if (cake.imageUrl && !cake.imageUrl.startsWith('data:') && !cake.imageUrl.startsWith('blob:')) {
    lines.push(`Image: ${cake.imageUrl}`);
  }
  lines.push(`Order Type: Self-pickup only (${location})`);
  lines.push('');
  lines.push('Please confirm availability and pickup timing.');
  lines.push('');
  lines.push('Thank you!');

  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = sanitizeWhatsAppNumber(phoneNumber);
  const encodedMessage = encodeURIComponent(message);

  if (!digits) {
    return `https://wa.me/?text=${encodedMessage}`;
  }

  return `https://wa.me/${digits}?text=${encodedMessage}`;
}

export function buildProductWhatsAppUrl(
  phoneNumber: string,
  cake: WhatsAppCakeOrderInput
): string {
  const message = buildWhatsAppOrderMessage(cake);
  return buildWhatsAppUrl(phoneNumber, message);
}

export function buildGeneralWhatsAppUrl(phoneNumber: string): string {
  const message = `Hello Kashmira! I would love to enquire about ordering a custom cake from Dream Cake (self-pickup from ${siteConfig.pickupLocation}).`;
  return buildWhatsAppUrl(phoneNumber, message);
}
