import { MapPin } from 'lucide-react';
import { SafeCakeImage } from '@/components/storefront/safe-cake-image';
import { siteConfig } from '@/lib/config';

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-t border-border/70 bg-secondary/45"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12">
        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#e9cfd5] bg-card p-2 shadow-xs">
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <SafeCakeImage
                src="/assets/images/cake_belgian_chocolate_truffle_1797928476623.jpg"
                alt="Belgian chocolate truffle cake by Kashmira"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="relative mt-6 aspect-[4/5] overflow-hidden rounded-2xl border border-[#e9cfd5] bg-card p-2 shadow-xs">
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <SafeCakeImage
                src="/assets/images/cake_strawberry_vanilla_cream_1797928476950.jpg"
                alt="Strawberry vanilla cake by Kashmira"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs font-medium tracking-wide text-[#9e7339]">About Kashmira</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Handcrafted Fresh to Order
          </h2>

          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Every cake from Dream Cake by Kashmira is baked fresh for your celebration — from milestone bento cakes and birthday rosettes to ring ceremony floral designs. Choose your preferred flavour, size, custom name piping, and toppings right from our menu.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#e7cfc9] bg-card p-4">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#9e7339]" />
            <div>
              <p className="text-sm font-semibold text-foreground">Pickup Location</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {siteConfig.pickupLocation}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Home delivery is not available at this moment. Self-pickup only.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
