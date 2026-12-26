import { NextResponse, type NextRequest } from 'next/server';
import { getPublicProductBySlugRepo } from '@/lib/server/products-repo';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const cleanSlug = String(slug || '').trim().toLowerCase();
    if (!cleanSlug) {
      return NextResponse.json({ error: 'Cake slug is required.' }, { status: 400 });
    }

    const product = await getPublicProductBySlugRepo(cleanSlug);
    if (!product) {
      return NextResponse.json(
        { error: 'Cake not found or currently unavailable.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof Error && error.message === 'DATABASE_UNAVAILABLE') {
      return NextResponse.json({ error: 'Database connection unavailable.' }, { status: 503 });
    }
    console.error('[api/products/[slug]] Error:', error);
    return NextResponse.json({ error: 'Failed to load cake details.' }, { status: 500 });
  }
}
