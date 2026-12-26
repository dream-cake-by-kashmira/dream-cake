import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { getServerEnv, isCloudinaryConfigured } from './env';

function configureCloudinary() {
  const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = getServerEnv();
  if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
    throw new Error('Cloudinary credentials are not configured on the server.');
  }

  cloudinary.config({
    cloud_name: cloudinaryCloudName,
    api_key: cloudinaryApiKey,
    api_secret: cloudinaryApiSecret,
    secure: true,
  });
}

export async function uploadImageBuffer(
  buffer: Buffer,
  filenameHint?: string
): Promise<{ imageUrl: string; cloudinaryPublicId: string }> {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary credentials are not configured on the server.');
  }

  configureCloudinary();

  const sanitizedHint = filenameHint
    ? filenameHint.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40)
    : 'cake';

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'dream-cake-kashmira',
        resource_type: 'image',
        public_id: `${sanitizedHint}-${Date.now()}`,
        transformation: [{ quality: 'auto:good', fetch_format: 'auto' }],
      },
      (error, uploadResult) => {
        if (error || !uploadResult) {
          reject(error || new Error('Cloudinary upload failed.'));
          return;
        }
        resolve(uploadResult);
      }
    );

    stream.end(buffer);
  });

  return {
    imageUrl: result.secure_url,
    cloudinaryPublicId: result.public_id,
  };
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  if (
    !publicId ||
    publicId.startsWith('local/') ||
    publicId.startsWith('local-upload/') ||
    !isCloudinaryConfigured()
  ) {
    return;
  }

  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
