const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|avif|gif)$/i;

export const MAX_DEVICE_INPUT_SIZE_BYTES = 15 * 1024 * 1024;
export const MAX_BACKEND_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export interface DeviceImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateDeviceImageFile(file: {
  name?: string;
  type?: string;
  size: number;
}): DeviceImageValidationResult {
  const mime = (file.type || '').toLowerCase().trim();
  const name = (file.name || '').trim();
  const hasValidMime = Boolean(mime) && (ALLOWED_IMAGE_MIME_TYPES.has(mime) || mime.startsWith('image/'));
  const hasValidExtension = ALLOWED_IMAGE_EXTENSIONS.test(name);

  if (!hasValidMime && !hasValidExtension) {
    return {
      valid: false,
      error: 'Please select a valid image file (JPG, PNG, or WebP) from your device.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected image file appears to be empty.',
    };
  }

  if (file.size > MAX_DEVICE_INPUT_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image file size must not exceed 15 MB.',
    };
  }

  return { valid: true };
}

export function computeScaledDimensions(
  width: number,
  height: number,
  maxDimension = 1080
): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: 800, height: 600 };
  }
  const largestSide = Math.max(width, height);
  if (largestSide <= maxDimension) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  const scale = maxDimension / largestSide;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Could not decode this image file. Please try a JPG, PNG, or WebP photo.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file from device.'));
      }
    };
    reader.onerror = () => reject(new Error('Unable to read image file from device.'));
    reader.readAsDataURL(file);
  });
}

export async function processDeviceImageForLocalStorage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ dataUrl: string; publicId: string }> {
  onProgress?.(20);
  const objectUrl = URL.createObjectURL(file);

  try {
    let img: HTMLImageElement;
    try {
      img = await loadImageElement(objectUrl);
    } catch {
      const rawDataUrl = await readFileAsDataUrl(file);
      img = await loadImageElement(rawDataUrl);
    }

    onProgress?.(55);

    const { width, height } = computeScaledDimensions(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      1080
    );
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const raw = await readFileAsDataUrl(file);
      onProgress?.(100);
      return {
        dataUrl: raw,
        publicId: buildLocalUploadId(file.name),
      };
    }

    ctx.fillStyle = '#fffaf9';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    onProgress?.(85);

    let dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    if (dataUrl.length > 350_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    }

    onProgress?.(100);

    return {
      dataUrl,
      publicId: buildLocalUploadId(file.name),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function prepareFileForBackendUpload(file: File): Promise<File> {
  const mime = (file.type || '').toLowerCase();
  const isBackendMime = mime === 'image/jpeg' || mime === 'image/png' || mime === 'image/webp';

  if (isBackendMime && file.size <= MAX_BACKEND_IMAGE_SIZE_BYTES) {
    return file;
  }

  const { dataUrl } = await processDeviceImageForLocalStorage(file);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const cleanName = (file.name || 'cake-photo').replace(/\.[^.]+$/, '') + '.jpg';
  return new File([blob], cleanName, { type: 'image/jpeg' });
}

function buildLocalUploadId(filename?: string): string {
  const slug =
    (filename || 'cake-photo')
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'cake-photo';
  return `local-upload/${slug}-${Date.now()}`;
}
