'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, MapPin, MessageCircle } from 'lucide-react';
import { CakeCard } from '@/components/storefront/cake-card';
import { SafeCakeImage } from '@/components/storefront/safe-cake-image';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { siteConfig } from '@/lib/config';
import {
  calculateCakePrice,
  sanitizeCustomCakeName,
  sanitizeCustomerInstructions,
} from '@/lib/pricing';
import type { CakeProduct } from '@/lib/types';
import { cn } from '@/lib/utils';
import { buildProductWhatsAppUrl, formatInrPrice } from '@/lib/whatsapp';

interface CakeCustomizerProps {
  initialCake: CakeProduct;
  relatedCakes: CakeProduct[];
}

export function CakeCustomizer({
  initialCake,
  relatedCakes,
}: CakeCustomizerProps) {
  const cake = initialCake;
  const related = relatedCakes;

  const variants = useMemo(() => cake.variants || [], [cake.variants]);
  const flavors = useMemo(() => cake.flavors || [], [cake.flavors]);
  const toppings = useMemo(() => cake.toppings || [], [cake.toppings]);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedFlavorIdx, setSelectedFlavorIdx] = useState(0);
  const [selectedToppingNames, setSelectedToppingNames] = useState<string[]>([]);
  const [customName, setCustomName] = useState('');
  const [customerInstructions, setCustomerInstructions] = useState('');

  const safeVariantIdx = selectedVariantIdx < variants.length ? selectedVariantIdx : 0;
  const safeFlavorIdx = selectedFlavorIdx < flavors.length ? selectedFlavorIdx : 0;

  const selectedVariant = variants[safeVariantIdx] || null;
  const selectedFlavor = flavors[safeFlavorIdx] || null;
  const selectedToppings = toppings.filter((t) => selectedToppingNames.includes(t.name));

  const breakdown = calculateCakePrice(cake.price, {
    variant: selectedVariant,
    flavor: selectedFlavor,
    toppings: selectedToppings,
  });

  const cleanCustomName = sanitizeCustomCakeName(customName, 40);
  const cleanInstructions = sanitizeCustomerInstructions(customerInstructions, 250);

  const toggleTopping = (name: string) => {
    setSelectedToppingNames((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const whatsappUrl = buildProductWhatsAppUrl(siteConfig.whatsappNumber, {
    name: cake.name,
    price: breakdown.totalPrice,
    imageUrl: cake.imageUrl,
    variantLabel: selectedVariant?.label,
    flavorName: selectedFlavor?.name,
    customName: cake.allowsCustomName !== false ? cleanCustomName : undefined,
    toppings: selectedToppings,
    customerInstructions: cleanInstructions || undefined,
    pickupLocation: siteConfig.pickupLocation,
  });

  const descriptionParagraphs = (cake.description || cake.shortDescription)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-7">
        <Link
          href="/cakes"
          className="inline-flex items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to All Cakes
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-2xl border border-[#ebd2ce] bg-card p-2.5 shadow-xs">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-secondary">
              <SafeCakeImage
                src={cake.imageUrl}
                alt={cake.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
            {descriptionParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span>{cake.category || 'Signature Cakes'}</span>
            <span aria-hidden="true">·</span>
            <span className={cake.isAvailable ? 'text-[#5b6f4e]' : 'text-destructive'}>
              {cake.isAvailable ? 'Available for Pickup' : 'Currently Unavailable'}
            </span>
          </div>

          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            {cake.name}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {cake.shortDescription}
          </p>

          <div className="mt-6 space-y-6 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            {variants.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-foreground">
                  1. Choose Weight / Pack Size
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {variants.map((variant, idx) => {
                    const active = idx === safeVariantIdx;
                    return (
                      <button
                        key={`${variant.label}-${idx}`}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        aria-pressed={active}
                        className={cn(
                          'flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors',
                          active
                            ? 'border-[#b88d48] bg-[#faf0ef] text-foreground shadow-xs'
                            : 'border-border bg-background text-foreground/85 hover:bg-secondary/60'
                        )}
                      >
                        <span className="text-sm font-medium">{variant.label}</span>
                        <span className="text-sm font-semibold tabular-nums text-foreground">
                          {formatInrPrice(variant.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {flavors.length > 0 && (
              <div className={cn(variants.length > 0 && 'border-t border-border/70 pt-6')}>
                <p className="text-sm font-semibold text-foreground">
                  {variants.length > 0 ? '2. ' : '1. '}Choose Flavour
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {flavors.map((flavor, idx) => {
                    const active = idx === safeFlavorIdx;
                    return (
                      <button
                        key={`${flavor.name}-${idx}`}
                        type="button"
                        onClick={() => setSelectedFlavorIdx(idx)}
                        aria-pressed={active}
                        className={cn(
                          'inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition-colors',
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground/85 hover:bg-secondary'
                        )}
                      >
                        <span>{flavor.name}</span>
                        {flavor.priceDelta > 0 && (
                          <span
                            className={cn(
                              'tabular-nums',
                              active ? 'text-primary-foreground/85' : 'text-[#9e7339]'
                            )}
                          >
                            +{formatInrPrice(flavor.priceDelta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {cake.allowsCustomName !== false && (
              <div className="border-t border-border/70 pt-6">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="custom-cake-name" className="text-sm font-semibold text-foreground">
                    Custom Name / Message (Optional)
                  </Label>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {customName.length}/40
                  </span>
                </div>
                <Input
                  id="custom-cake-name"
                  type="text"
                  maxLength={40}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g., Happy Birthday Riya or Rahul ♥ Priya"
                  className="mt-2.5 h-11 rounded-lg border-border bg-background text-sm"
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Hand-piped neatly on your cake or written on a gift card for cupcakes &amp; pastries.
                </p>
              </div>
            )}

            {toppings.length > 0 && (
              <div className="border-t border-border/70 pt-6">
                <p className="text-sm font-semibold text-foreground">
                  Extra Toppings &amp; Add-ons (Optional)
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {toppings.map((topping) => {
                    const checked = selectedToppingNames.includes(topping.name);
                    return (
                      <button
                        key={topping.name}
                        type="button"
                        onClick={() => toggleTopping(topping.name)}
                        aria-pressed={checked}
                        className={cn(
                          'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                          checked
                            ? 'border-[#b88d48] bg-[#faf0ef] text-foreground'
                            : 'border-border bg-background text-foreground/85 hover:bg-secondary/60'
                        )}
                      >
                        <span className="flex items-center gap-2.5 text-xs font-medium">
                          <span
                            className={cn(
                              'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                              checked
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-[#d3bcb8] bg-card'
                            )}
                          >
                            {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          <span>{topping.name}</span>
                        </span>
                        <span className="ml-2 text-xs font-semibold tabular-nums text-[#9e7339]">
                          +{formatInrPrice(topping.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="border-t border-border/70 pt-6">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="customer-instructions" className="text-sm font-semibold text-foreground">
                  Special Customer Instructions (Optional)
                </Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {customerInstructions.length}/250
                </span>
              </div>
              <Textarea
                id="customer-instructions"
                rows={3}
                maxLength={250}
                value={customerInstructions}
                onChange={(e) => setCustomerInstructions(e.target.value)}
                placeholder="e.g., Eggless requested, less sugar, pastel blue cream shade, pickup around 5:30 PM..."
                className="mt-2.5 rounded-lg border-border bg-background text-sm"
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Share dietary preferences, colour theme notes, or preferred pickup timing with Kashmira.
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-[#ebd2ce] bg-[#fcf6f5] p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Base Price {selectedVariant ? `(${selectedVariant.label})` : ''}
                </span>
                <span className="tabular-nums font-medium text-foreground">
                  {formatInrPrice(breakdown.basePrice)}
                </span>
              </div>
              {breakdown.flavorDelta !== 0 && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Flavour ({selectedFlavor?.name})</span>
                  <span className="tabular-nums font-medium text-foreground">
                    +{formatInrPrice(breakdown.flavorDelta)}
                  </span>
                </div>
              )}
              {breakdown.toppingsTotal > 0 && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Toppings ({selectedToppings.length})</span>
                  <span className="tabular-nums font-medium text-foreground">
                    +{formatInrPrice(breakdown.toppingsTotal)}
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-border/80 pt-2.5">
                <span className="text-sm font-semibold text-foreground">Total Estimated Price</span>
                <span
                  data-testid="customizer-total-price"
                  className="font-serif text-2xl font-semibold tabular-nums text-foreground"
                >
                  {formatInrPrice(breakdown.totalPrice)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[#e7cfc9] bg-background px-4 py-3 text-xs leading-relaxed text-[#5c4946]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9e7339]" />
              <span>
                <strong className="font-semibold text-foreground">Home delivery is not available right now.</strong>{' '}
                Self-pickup only from <strong className="font-semibold text-foreground">{siteConfig.pickupLocation}</strong>.
              </span>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="customizer-whatsapp-button"
              className={cn(
                buttonVariants({ variant: 'default', size: 'lg' }),
                'h-12 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90'
              )}
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Order on WhatsApp · {formatInrPrice(breakdown.totalPrice)}
            </a>

            <p className="text-center text-xs text-muted-foreground">
              Sends your selected size/pack, flavour, custom name, toppings, instructions, and pickup note directly to Kashmira on WhatsApp.
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-serif text-2xl font-semibold text-foreground sm:text-3xl">
            More Creations to Explore
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <CakeCard key={item._id} cake={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
