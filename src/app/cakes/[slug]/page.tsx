import type { Metadata } from 'next';
import { CakeDetailView } from '@/components/storefront/cake-detail-view';
import { SiteFooter } from '@/components/storefront/site-footer';
import { SiteHeader } from '@/components/storefront/site-header';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/admin-auth';
import { getPublicProductBySlugRepo, listPublicProductsRepo } from '@/lib/server/products-repo';
import type { CakeProduct } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface CakeDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function loadCakeSafely(slug: string): Promise<{
  cake: CakeProduct | null;
  related: CakeProduct[];
  error: string | null;
}> {
  try {
    const cake = await getPublicProductBySlugRepo(slug);
    let related: CakeProduct[] = [];
    if (cake) {
      const list = await listPublicProductsRepo({ limit: 6 }).catch(() => null);
      if (list?.products) {
        related = list.products.filter((item) => item.slug !== cake.slug).slice(0, 3);
      }
    }
    return { cake, related, error: null };
  } catch (err) {
    return {
      cake: null,
      related: [],
      error: err instanceof Error ? err.message : 'Unable to load cake details right now.',
    };
  }
}

export async function generateMetadata({ params }: CakeDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { cake } = await loadCakeSafely(slug);

  if (!cake) {
    return {
      title: 'Custom Bakery Item',
      description: 'Explore handcrafted custom cakes by Dream Cake by Kashmira.',
    };
  }

  return {
    title: cake.name,
    description: `${cake.shortDescription} Self-pickup from Bhuipara, Pandua, Hooghly.`,
    openGraph: {
      title: `${cake.name} | Dream Cake by Kashmira`,
      description: `${cake.shortDescription} Self-pickup from Bhuipara, Pandua, Hooghly.`,
      type: 'website',
      images: [
        {
          url: cake.imageUrl,
          alt: cake.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${cake.name} | Dream Cake by Kashmira`,
      description: `${cake.shortDescription} Self-pickup from Bhuipara, Pandua, Hooghly.`,
      images: [cake.imageUrl],
    },
  };
}

export default async function CakeDetailPage({ params }: CakeDetailPageProps) {
  const { slug } = await params;
  const { cake, related, error } = await loadCakeSafely(slug);

  const authorizedEmailsEnv = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader authorizedEmailsEnv={authorizedEmailsEnv} />
      <CakeDetailView
        slug={slug}
        serverCake={cake}
        serverRelated={related}
        serverError={error}
      />
      <SiteFooter />
    </div>
  );
}
