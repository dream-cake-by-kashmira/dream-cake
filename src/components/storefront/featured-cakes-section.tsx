import Link from 'next/link';
import { ArrowRight, CakeSlice } from 'lucide-react';
import { CakeCard } from '@/components/storefront/cake-card';
import { buttonVariants } from '@/components/ui/button';
import { siteConfig } from '@/lib/config';
import type { CakeProduct } from '@/lib/types';
import { cn } from '@/lib/utils';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

interface FeaturedCakesSectionProps {
  featuredCakes: CakeProduct[];
}

export function FeaturedCakesSection({ featuredCakes }: FeaturedCakesSectionProps) {
  const whatsappUrl = buildGeneralWhatsAppUrl(siteConfig.whatsappNumber);

  return (
    <section id="top-cakes" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-4 border-b border-border/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#9e7339]">Most Loved</p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Top Cakes
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
            Customer favourites ready to customise with flavours, name printing, and toppings.
          </p>
        </div>

        <Link
          href="/cakes"
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'h-10 rounded-lg border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary whitespace-nowrap shrink-0'
          )}
        >
          See All Products
          <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
        </Link>
      </div>

      {featuredCakes.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-xs">
          <CakeSlice className="mx-auto h-9 w-9 text-[#9e7339]" strokeWidth={1.5} />
          <h3 className="mt-4 font-serif text-2xl font-semibold text-foreground">
            Fresh Creations Coming Soon
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Kashmira is updating our signature menu. Browse all items or message directly on WhatsApp for custom celebration orders.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/cakes"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 border-border bg-background hover:bg-secondary'
              )}
            >
              View Full Menu
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: 'default' }),
                'h-10 bg-primary text-primary-foreground hover:bg-primary/90'
              )}
            >
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCakes.map((cake) => (
            <CakeCard key={cake._id} cake={cake} />
          ))}
        </div>
      )}
    </section>
  );
}
