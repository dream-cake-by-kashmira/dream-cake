import { NextResponse, type NextRequest } from 'next/server';
import { listPublicProductsRepo } from '@/lib/server/products-repo';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(searchParams.get('limit') || '20', 10) || 20)
    );
    const search = searchParams.get('search') || undefined;
    const category = searchParams.get('category') || undefined;

    const data = await listPublicProductsRepo({
      page,
      limit,
      search,
      category,
    });

    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof Error && error.message === 'DATABASE_UNAVAILABLE') {
      return NextResponse.json({ error: 'Database connection unavailable.' }, { status: 503 });
    }
    console.error('[api/products] Error:', error);
    return NextResponse.json({ error: 'Failed to fetch cakes.' }, { status: 500 });
  }
}
