import { NextResponse, type NextRequest } from 'next/server';
import { requireAdminSession } from '@/lib/server/auth';
import { uploadImageBuffer } from '@/lib/server/cloudinary';
import { isCloudinaryConfigured } from '@/lib/server/env';
import { MAX_IMAGE_SIZE_BYTES, validateImageUpload } from '@/lib/server/validation';

export async function POST(req: NextRequest) {
  const authResult = await requireAdminSession(req);
  if (!authResult.ok) return authResult.response;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: 'Cloudinary is not configured on the Next.js server.' },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid multipart upload request.' }, { status: 400 });
  }

  const file = formData.get('image');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Please select an image file to upload.' }, { status: 400 });
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return NextResponse.json({ error: 'Image size must not exceed 5 MB.' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = validateImageUpload({
    mimetype: file.type,
    size: file.size,
    buffer,
  });

  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const uploaded = await uploadImageBuffer(buffer, file.name);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    console.error('[api/admin/upload] Error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image to Cloudinary.' },
      { status: 500 }
    );
  }
}
