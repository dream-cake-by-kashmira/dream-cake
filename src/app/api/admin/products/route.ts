import { NextResponse, type NextRequest } from 'next/server';
import { requireAdminSession } from '@/lib/server/auth';
import {
  createAdminProductRepo,
  isMongoLive,
  listAdminProductsRepo,
} from '@/lib/server/products-repo';
import { createProductSchema } from '@/lib/server/validation';

export async function GET(req: NextRequest) {
  const authResult = await requireAdminSession(req);
  if (!authResult.ok) return authResult.response;

  if (!(await isMongoLive())) {
    return NextResponse.json(
      { error: 'Database is not connected. Configure MONGODB_URI to enable cloud catalog.' },
      { status: 503 }
    );
  }

  try {
    const searchParams = req.nextUrl.searchParams;
    const data = await listAdminProductsRepo({
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      availability: searchParams.get('availability') || undefined,
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('[api/admin/products GET] Error:', error);
    return NextResponse.json({ error: 'Failed to load admin products.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireAdminSession(req);
  if (!authResult.ok) return authResult.response;

  if (!(await isMongoLive())) {
    return NextResponse.json(
      { error: 'Database is not connected. Configure MONGODB_URI to enable cloud catalog.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Invalid product data.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const product = await createAdminProductRepo(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('[api/admin/products POST] Error:', error);
    return NextResponse.json({ error: 'Failed to create cake.' }, { status: 500 });
  }
}
