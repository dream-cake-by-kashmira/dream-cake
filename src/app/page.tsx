import { SiteHeader } from '@/components/storefront/site-header';
import { OwnerAdminBar } from '@/components/storefront/owner-admin-bar';
import { HeroSection } from '@/components/storefront/hero-section';
import { FeaturedCakesSection } from '@/components/storefront/featured-cakes-section';
import { AboutSection } from '@/components/storefront/about-section';
import { ContactSection } from '@/components/storefront/contact-section';
import { SiteFooter } from '@/components/storefront/site-footer';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/admin-auth';
import { getFeaturedProductsRepo } from '@/lib/server/products-repo';
import type { CakeProduct } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let featuredCakes: CakeProduct[] = [];
  try {
    featuredCakes = await getFeaturedProductsRepo();
  } catch {
    featuredCakes = [];
  }

  const authorizedEmailsEnv = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader authorizedEmailsEnv={authorizedEmailsEnv} />
      <main className="flex-1">
        <OwnerAdminBar authorizedEmailsEnv={authorizedEmailsEnv} />
        <HeroSection />
        <FeaturedCakesSection featuredCakes={featuredCakes} />
        <AboutSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </div>
  );
}
