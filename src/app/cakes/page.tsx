import type { Metadata } from 'next';
import { SiteHeader } from '@/components/storefront/site-header';
import { CakeCollection } from '@/components/storefront/cake-collection';
import { ContactSection } from '@/components/storefront/contact-section';
import { SiteFooter } from '@/components/storefront/site-footer';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/admin-auth';
import { listPublicProductsRepo } from '@/lib/server/products-repo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Our Cakes',
  description:
    'Browse all available handcrafted celebration cakes by Dream Cake by Kashmira. Customize weight, flavour, name, and toppings for self-pickup from Bhuipara, Pandua, Hooghly.',
};

export default async function OurCakesPage() {
  let initialData;
  try {
    initialData = await listPublicProductsRepo({ page: 1, limit: 20 });
  } catch {
    initialData = undefined;
  }

  const authorizedEmailsEnv = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader authorizedEmailsEnv={authorizedEmailsEnv} />
      <main className="flex-1">
        <CakeCollection
          initialData={initialData}
          sectionId="cakes"
          headingAs="h1"
        />
        <ContactSection />
      </main>
      <SiteFooter />
    </div>
  );
}
