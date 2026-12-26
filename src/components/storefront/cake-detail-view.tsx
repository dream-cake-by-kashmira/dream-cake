import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CakeCustomizer } from '@/components/storefront/cake-customizer';
import { buttonVariants } from '@/components/ui/button';
import { getStartingPrice } from '@/lib/pricing';
import type { CakeProduct } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CakeDetailViewProps {
  slug: string;
  serverCake: CakeProduct | null;
  serverRelated: CakeProduct[];
  serverError: string | null;
}

export function CakeDetailView({
  serverCake,
  serverRelated,
  serverError,
}: CakeDetailViewProps) {
  if (!serverCake) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-foreground sm:text-4xl">
          {serverError ? 'Unable to load this cake' : 'Cake not available'}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          {serverError ||
            'This item may have been removed or marked unavailable in Admin Studio.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/cakes"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'h-11 bg-primary px-5 text-primary-foreground'
            )}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Browse Available Cakes
          </Link>
        </div>
      </main>
    );
  }

  const startingPrice = getStartingPrice(serverCake);
  const jsonLdImage =
    serverCake.imageUrl &&
    !serverCake.imageUrl.startsWith('data:') &&
    !serverCake.imageUrl.startsWith('blob:')
      ? serverCake.imageUrl
      : undefined;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: serverCake.name,
    description: serverCake.description || serverCake.shortDescription,
    ...(jsonLdImage ? { image: jsonLdImage } : {}),
    category: serverCake.category,
    brand: {
      '@type': 'Brand',
      name: 'Dream Cake by Kashmira',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: String(startingPrice),
      availability: serverCake.isAvailable
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <CakeCustomizer initialCake={serverCake} relatedCakes={serverRelated} />
    </>
  );
}
