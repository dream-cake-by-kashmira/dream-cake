'use client';

import Link from 'next/link';
import { MessageCircle, SlidersHorizontal } from 'lucide-react';
import { SafeCakeImage } from '@/components/storefront/safe-cake-image';
import { buttonVariants } from '@/components/ui/button';
import { siteConfig } from '@/lib/config';
import { getStartingPrice, hasMultiplePrices } from '@/lib/pricing';
import type { CakeProduct } from '@/lib/types';
import { cn } from '@/lib/utils';
import { buildProductWhatsAppUrl, formatInrPrice } from '@/lib/whatsapp';

interface CakeCardProps {
  cake: CakeProduct;
}

export function CakeCard({ cake }: CakeCardProps) {
  const startingPrice = getStartingPrice(cake);
  const multiplePrices = hasMultiplePrices(cake);
  const flavorNames = (cake.flavors || []).map((f) => f.name).filter(Boolean);
  const defaultVariant = cake.variants?.[0]?.label;
  const defaultFlavor = cake.flavors?.[0]?.name;

  const whatsappUrl = buildProductWhatsAppUrl(siteConfig.whatsappNumber, {
    name: cake.name,
    price: startingPrice,
    imageUrl: cake.imageUrl,
    variantLabel: defaultVariant,
    flavorName: defaultFlavor,
  });

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/cakes/${encodeURIComponent(cake.slug)}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-secondary"
        aria-label={`Customize and view details for ${cake.name}`}
      >
        <SafeCakeImage
          src={cake.imageUrl || '/images/cake-pink-floral-roses.jpg'}
          alt={cake.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={cn(
            'object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]',
            cake.imageUrl?.includes('cake-ring-ceremony') && 'object-[50%_20%]'
          )}
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="truncate">{cake.category || 'Signature Cakes'}</span>
          <span aria-hidden="true">·</span>
          <span className={cake.isAvailable ? 'text-[#5b6f4e]' : 'text-destructive'}>
            {cake.isAvailable ? 'Pickup Available' : 'Unavailable'}
          </span>
        </div>

        <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-foreground">
          <Link
            href={`/cakes/${encodeURIComponent(cake.slug)}`}
            className="transition-colors hover:text-[#9e7339]"
          >
            {cake.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {cake.shortDescription}
        </p>

        {flavorNames.length > 0 && (
          <p className="mt-3 line-clamp-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">Flavours:</span>{' '}
            {flavorNames.slice(0, 4).join(', ')}
            {flavorNames.length > 4 ? ` +${flavorNames.length - 4}` : ''}
          </p>
        )}

        <div className="mt-4 flex items-baseline justify-between border-t border-border/70 pt-4">
          <div>
            {multiplePrices && (
              <span className="mr-1.5 text-xs font-medium text-muted-foreground">From </span>
            )}
            <span className="text-lg font-semibold tabular-nums text-foreground">
              {formatInrPrice(startingPrice)}
            </span>
          </div>
          {cake.variants && cake.variants.length > 0 && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {cake.variants.length} {cake.variants.length === 1 ? 'size' : 'sizes'}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={`/cakes/${encodeURIComponent(cake.slug)}`}
            className={cn(
              buttonVariants({ variant: 'default' }),
              'h-10 rounded-lg bg-primary text-xs font-medium text-primary-foreground hover:bg-primary/90 whitespace-nowrap'
            )}
          >
            <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
            Customize
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-10 rounded-lg border-border bg-background text-xs font-medium text-foreground hover:bg-secondary whitespace-nowrap'
            )}
          >
            <MessageCircle className="mr-1.5 h-3.5 w-3.5 text-[#9e7339]" />
            Order
          </a>
        </div>
      </div>
    </article>
  );
}
