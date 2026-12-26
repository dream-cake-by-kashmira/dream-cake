import test from 'node:test';
import assert from 'node:assert/strict';
import { computeScaledDimensions, validateDeviceImageFile } from './image-upload';

test('validateDeviceImageFile accepts valid device image files and rejects invalid files', () => {
  assert.deepEqual(
    validateDeviceImageFile({
      name: 'birthday-cake.jpg',
      type: 'image/jpeg',
      size: 420_000,
    }),
    { valid: true }
  );

  assert.deepEqual(
    validateDeviceImageFile({
      name: 'photo.webp',
      type: '',
      size: 250_000,
    }),
    { valid: true }
  );

  const emptyResult = validateDeviceImageFile({
    name: 'empty.jpg',
    type: 'image/jpeg',
    size: 0,
  });
  assert.equal(emptyResult.valid, false);

  const oversized = validateDeviceImageFile({
    name: 'huge.png',
    type: 'image/png',
    size: 16 * 1024 * 1024,
  });
  assert.equal(oversized.valid, false);

  const badType = validateDeviceImageFile({
    name: 'notes.pdf',
    type: 'application/pdf',
    size: 50_000,
  });
  assert.equal(badType.valid, false);
});

test('computeScaledDimensions scales large photos while preserving aspect ratio', () => {
  assert.deepEqual(computeScaledDimensions(800, 600, 1080), { width: 800, height: 600 });
  assert.deepEqual(computeScaledDimensions(2160, 1080, 1080), { width: 1080, height: 540 });
  assert.deepEqual(computeScaledDimensions(1080, 2160, 1080), { width: 540, height: 1080 });
});
