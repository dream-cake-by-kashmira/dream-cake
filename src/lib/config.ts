export const siteConfig = {
  brandName: 'Dream Cake',
  subBrand: 'by Kashmira',
  fullTitle: 'Dream Cake by Kashmira',
  developerName: 'Sk Nasim Ali',
  developerPortfolioUrl: 'https://dev-nasim.vercel.app/',
  developerGithubUrl: 'https://github.com/DevNasim01',
  developerLinkedInUrl: 'https://www.linkedin.com/in/sk-nasim-ali/',
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').trim(),
  instagramUrl: (process.env.NEXT_PUBLIC_INSTAGRAM_URL || '').trim(),
  facebookUrl: (process.env.NEXT_PUBLIC_FACEBOOK_URL || '').trim(),
  clerkPublishableKey: (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '').trim(),
  pickupLocation: 'Bhuipara, Pandua, Hooghly',
  pickupNotice:
    'Home delivery is not available at this moment. Self-pickup only from Bhuipara, Pandua, Hooghly.',
  pickupNoticeShort: 'Pickup Only · Bhuipara, Pandua, Hooghly (No Home Delivery)',
};

export function isClerkEnabled(): boolean {
  return Boolean(siteConfig.clerkPublishableKey);
}
