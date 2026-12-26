import { NextResponse } from 'next/server';
import { isCloudinaryConfigured, isMongoConfigured } from '@/lib/server/env';
import { isMongoLive } from '@/lib/server/products-repo';

export async function GET() {
  const mongoConfigured = isMongoConfigured();
  const mongoConnected = mongoConfigured ? await isMongoLive() : false;

  return NextResponse.json({
    status: mongoConnected ? 'ok' : 'degraded',
    database: mongoConnected ? 'mongodb' : 'disconnected',
    cloudinary: isCloudinaryConfigured(),
  });
}
