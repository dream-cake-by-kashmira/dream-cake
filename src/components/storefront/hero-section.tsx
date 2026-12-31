'use client';

import Link from 'next/link';
import { ArrowRight, Camera, Globe, MapPin, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from '@/components/brand-logo';
import { SafeCakeImage } from '@/components/storefront/safe-cake-image';
import { buttonVariants } from '@/components/ui/button';
import { siteConfig } from '@/lib/config';
import { cn } from '@/lib/utils';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export function HeroSection() {
  const whatsappUrl = buildGeneralWhatsAppUrl(siteConfig.whatsappNumber);

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-[#fefbfb] via-[#fbf2f1] to-[#fefbfb]"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-center lg:col-span-6"
        >
          <div className="mb-5 inline-flex w-fit rounded-2xl border border-[#ebd2ce] bg-white p-2 shadow-xs">
            <BrandLogo href="" size="lg" />
          </div>

          <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
            Every Celebration Deserves a Beautiful Cake
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Freshly baked custom cakes by Kashmira. Pick your weight, flavour, custom name message, and toppings — then send your order on WhatsApp.
          </p>

          <Link
            href="https://www.google.com/maps/search/?api=1&query=Dream+Cake+by+Kashmira&query_place_id=ChIJUTgqhKf1-DkR0n0Zddyoix4"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open pickup location in Google Maps: ${siteConfig.pickupLocation}`}
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#e7cfc9] bg-card px-4 py-3 text-xs leading-relaxed text-[#5c4946] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#d8b8b3] hover:bg-white/80 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
          >
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9e7339]" />
            <span>
              <strong className="font-semibold text-foreground">Pickup Only:</strong> Home delivery is not available right now. Please collect orders from{' '}
              <strong className="font-semibold text-foreground">{siteConfig.pickupLocation}</strong>.
            </span>
          </Link>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href="/cakes"
              className={cn(
                buttonVariants({ variant: 'default', size: 'lg' }),
                'h-12 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 whitespace-nowrap shrink-0'
              )}
            >
              Browse &amp; Customize Cakes
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-12 rounded-lg border-[#e0c2be] bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-secondary whitespace-nowrap shrink-0'
              )}
            >
              <MessageCircle className="mr-2 h-4 w-4 text-[#9e7339]" />
              Order on WhatsApp
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-border/70 pt-5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">Connect:</span>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#9e7339]" />
              WhatsApp
            </a>
            {siteConfig.instagramUrl ? (
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Camera className="h-3.5 w-3.5 text-[#9e7339]" />
                Instagram
              </a>
            ) : (
              <Link
                href="/#contact"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Camera className="h-3.5 w-3.5 text-[#9e7339]" />
                Instagram
              </Link>
            )}
            {siteConfig.facebookUrl && (
              <a
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Globe className="h-3.5 w-3.5 text-[#9e7339]" />
                Facebook
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 gap-3.5 lg:col-span-6"
        >
          <div className="col-span-2 overflow-hidden rounded-2xl border border-[#ebd2ce] bg-card p-2 shadow-sm">
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl bg-secondary">
              <SafeCakeImage
                src="/assets/images/hero_blush_floral_cake_1797928475453.jpg"
                alt="Handcrafted blush floral cake by Dream Cake by Kashmira"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-[50%_18%]"
              />
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#ebd2ce] bg-card p-1.5 shadow-xs">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-secondary">
              <SafeCakeImage
                src="/assets/images/cake_strawberry_vanilla_cream_1797928476950.jpg"
                alt="Strawberry vanilla celebration cake by Kashmira"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#ebd2ce] bg-card p-1.5 shadow-xs">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-secondary">
              <SafeCakeImage
                src="/assets/images/cake_rasmalai_pistachio_fusion_1797928477860.jpg"
                alt="Rasmalai pistachio fusion cake by Kashmira"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
