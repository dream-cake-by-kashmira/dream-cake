import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import { Providers } from '@/components/providers';
import 'lenis/dist/lenis.css';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const siteUrl = process.env.APP_URL || 'https://dream-cake-by-kashmira.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Dream Cake by Kashmira — Handcrafted Celebration Cakes',
    template: '%s | Dream Cake by Kashmira',
  },
  description:
    'Beautifully handcrafted custom cakes made with love by Kashmira in Bhuipara, Pandua, Hooghly. Self-pickup only — customize flavours, weights, names, and toppings and order on WhatsApp.',
  icons: {
    icon: '/images/dream-cake-logo.png',
    apple: '/images/dream-cake-logo.png',
  },
  openGraph: {
    title: 'Dream Cake by Kashmira — Handcrafted Celebration Cakes',
    description:
      'Handcrafted custom cakes in Bhuipara, Pandua, Hooghly. Self-pickup only — order directly on WhatsApp.',
    type: 'website',
    siteName: 'Dream Cake by Kashmira',
    url: siteUrl,
    images: [
      {
        url: '/assets/images/hero_blush_floral_cake_1797928475453.jpg',
        width: 702,
        height: 860,
        alt: 'Dream Cake by Kashmira handcrafted ring ceremony cake with fresh red roses',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dream Cake by Kashmira — Handcrafted Celebration Cakes',
    description:
      'Handcrafted custom cakes in Bhuipara, Pandua, Hooghly. Self-pickup only — order directly on WhatsApp.',
    images: ['/assets/images/hero_blush_floral_cake_1797928475453.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

  const bakeryJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: 'Dream Cake by Kashmira',
    description:
      'Beautifully handcrafted custom cakes made with love for birthdays, engagements, and special moments. Self-pickup only from Bhuipara, Pandua, Hooghly.',
    url: siteUrl,
    image: `${siteUrl}/assets/images/hero_blush_floral_cake_1797928475453.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Bhuipara',
      addressLocality: 'Pandua',
      addressRegion: 'Hooghly, West Bengal',
      addressCountry: 'IN',
    },
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body suppressHydrationWarning className="min-h-screen bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(bakeryJsonLd) }}
        />
        <Providers clerkPublishableKey={clerkPublishableKey}>{children}</Providers>
      </body>
    </html>
  );
}
