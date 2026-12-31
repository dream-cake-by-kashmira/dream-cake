import { Camera, Globe, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { siteConfig } from '@/lib/config';
import { cn } from '@/lib/utils';
import { buildGeneralWhatsAppUrl, sanitizeWhatsAppNumber } from '@/lib/whatsapp';

export function ContactSection() {
  const whatsappUrl = buildGeneralWhatsAppUrl(siteConfig.whatsappNumber);
  const formattedDigits = sanitizeWhatsAppNumber(siteConfig.whatsappNumber);

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-[#ebd4d9] bg-card p-6 shadow-xs sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[#9e7339]">
              Order &amp; Pickup
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Order on WhatsApp
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Pick your cake, customise the weight, flavour, name, and toppings, and message Kashmira on WhatsApp to confirm your pickup time.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: 'default', size: 'lg' }),
                  'h-11 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 whitespace-nowrap'
                )}
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Chat on WhatsApp
              </a>

              {siteConfig.instagramUrl && (
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'h-11 rounded-lg border-border bg-background px-5 text-sm font-medium text-foreground hover:bg-secondary whitespace-nowrap'
                  )}
                >
                  <Camera className="mr-2 h-4 w-4 text-[#9e7339]" />
                  Instagram
                </a>
              )}

              {siteConfig.facebookUrl && (
                <a
                  href={siteConfig.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'h-11 rounded-lg border-border bg-background px-5 text-sm font-medium text-foreground hover:bg-secondary whitespace-nowrap'
                  )}
                >
                  <Globe className="mr-2 h-4 w-4 text-[#9e7339]" />
                  Facebook
                </a>
              )}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border bg-background p-5 lg:col-span-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9e7339]" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Pickup Location (No Home Delivery)
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {siteConfig.pickupLocation}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Home delivery isn&apos;t available at this moment. Full street address will be shared on WhatsApp when confirming your order.
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Dream+Cake+by+Kashmira&query_place_id=ChIJUTgqhKf1-DkR0n0Zddyoix4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'sm' }),
                    'mt-3 h-8 border-border bg-card text-xs'
                  )}
                >
                  Open in Google Maps
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-border/80 pt-4">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#9e7339]" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">WhatsApp</p>
                {formattedDigits ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block text-sm font-medium tabular-nums text-foreground hover:text-[#9e7339]"
                  >
                    +{formattedDigits}
                  </a>
                ) : (
                  <p className="mt-0.5 text-sm text-foreground">
                    Message directly via the Chat on WhatsApp button
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-border/80 pt-4">
              <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#9e7339]" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Social Media</p>
                {siteConfig.instagramUrl || siteConfig.facebookUrl ? (
                  <p className="mt-0.5 text-sm text-foreground">
                    Follow Dream Cake by Kashmira for new cake designs and celebration updates.
                  </p>
                ) : (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Social links are updated regularly — enquire directly on WhatsApp anytime.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
