import { NextResponse, type NextRequest } from 'next/server';
import { requireAdminSession } from '@/lib/server/auth';
import { getAdminDashboardRepo, isMongoLive } from '@/lib/server/products-repo';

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
    const dashboard = await getAdminDashboardRepo();
    return NextResponse.json(dashboard);
  } catch (error) {
    console.error('[api/admin/dashboard] Error:', error);
    return NextResponse.json({ error: 'Failed to load dashboard metrics.' }, { status: 500 });
  }
}
