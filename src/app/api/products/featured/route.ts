import { NextResponse } from 'next/server';
import { getFeaturedProductsRepo } from '@/lib/server/products-repo';

export async function GET() {
  try {
    const products = await getFeaturedProductsRepo();
    return NextResponse.json({ products });
  } catch (error) {
    if (error instanceof Error && error.message === 'DATABASE_UNAVAILABLE') {
      return NextResponse.json({ error: 'Database connection unavailable.' }, { status: 503 });
    }
    console.error('[api/products/featured] Error:', error);
    return NextResponse.json({ error: 'Failed to load featured cakes.' }, { status: 500 });
  }
}
