import Link from 'next/link';
import { Camera, Globe, Lock, MapPin, MessageCircle } from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { siteConfig } from '@/lib/config';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

export function SiteFooter() {
  const whatsappUrl = buildGeneralWhatsAppUrl(siteConfig.whatsappNumber);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <BrandLogo href="/" size="sm" showTextLockup />
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-[#9e7339]" />
              <span>Pickup only · {siteConfig.pickupLocation} (No home delivery)</span>
            </p>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-5 text-sm font-medium text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <Link href="/#top-cakes" className="transition-colors hover:text-foreground">
              Top Cakes
            </Link>
            <Link href="/cakes" className="transition-colors hover:text-foreground">
              All Cakes
            </Link>
            <Link href="/#contact" className="transition-colors hover:text-foreground">
              Contact
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-[#9e7339] transition-colors hover:text-foreground"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Order on WhatsApp"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#9e7339]" />
              WhatsApp
            </a>
            {siteConfig.instagramUrl && (
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Camera className="h-3.5 w-3.5 text-[#9e7339]" />
                Instagram
              </a>
            )}
            {siteConfig.facebookUrl && (
              <a
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Globe className="h-3.5 w-3.5 text-[#9e7339]" />
                Facebook
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-border/80 pt-5 text-xs text-muted-foreground">
          <p>&copy; {currentYear} Dream Cake by Kashmira. All rights reserved.</p>
          <p className="mt-2">
            Freelance project by{' '}
            <a
              href={siteConfig.developerPortfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground transition-colors hover:text-[#9e7339]"
            >
              {siteConfig.developerName}
            </a>
            {' · '}
            <a
              href={siteConfig.developerGithubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
            {' · '}
            <a
              href={siteConfig.developerLinkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              LinkedIn
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
