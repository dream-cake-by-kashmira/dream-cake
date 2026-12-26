import { NextResponse, type NextRequest } from 'next/server';
import { requireAdminSession } from '@/lib/server/auth';
import {
  deleteAdminProductRepo,
  isMongoLive,
  updateAdminProductRepo,
} from '@/lib/server/products-repo';
import { updateProductSchema } from '@/lib/server/validation';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminSession(req);
  if (!authResult.ok) return authResult.response;

  if (!(await isMongoLive())) {
    return NextResponse.json(
      { error: 'Database is not connected. Configure MONGODB_URI to enable cloud catalog.' },
      { status: 503 }
    );
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Invalid update payload.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const updated = await updateAdminProductRepo(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'Cake not found.' }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_OBJECT_ID') {
      return NextResponse.json({ error: 'Invalid cake ID.' }, { status: 400 });
    }
    console.error('[api/admin/products PUT] Error:', error);
    return NextResponse.json({ error: 'Failed to update cake.' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdminSession(req);
  if (!authResult.ok) return authResult.response;

  if (!(await isMongoLive())) {
    return NextResponse.json(
      { error: 'Database is not connected. Configure MONGODB_URI to enable cloud catalog.' },
      { status: 503 }
    );
  }

  const { id } = await context.params;

  try {
    const removed = await deleteAdminProductRepo(id);
    if (!removed) {
      return NextResponse.json({ error: 'Cake not found.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Cake deleted successfully.', id });
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_OBJECT_ID') {
      return NextResponse.json({ error: 'Invalid cake ID.' }, { status: 400 });
    }
    console.error('[api/admin/products DELETE] Error:', error);
    return NextResponse.json({ error: 'Failed to delete cake.' }, { status: 500 });
  }
}
