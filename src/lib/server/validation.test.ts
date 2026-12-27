import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCloudinaryUrl } from './env';
import {
  buildPublicProductFilter,
  createProductSchema,
  escapeRegex,
  isSafeImageUrl,
  MAX_IMAGE_SIZE_BYTES,
  slugifyCakeName,
  updateProductSchema,
  validateImageUpload,
} from './validation';

test('isSafeImageUrl accepts https, http, safe site image paths, and bounded raster data URIs while rejecting unsafe values', () => {
  assert.equal(isSafeImageUrl('https://res.cloudinary.com/demo/image/upload/cake.jpg'), true);
  assert.equal(isSafeImageUrl('http://localhost:3000/images/cake-ring-ceremony.jpg'), true);
  assert.equal(isSafeImageUrl('/images/cake-pink-birthday.jpg'), true);
  assert.equal(isSafeImageUrl('/assets/images/hero_blush_floral_cake_1797928475453.jpg'), true);
  assert.equal(isSafeImageUrl('data:image/jpeg;base64,/9j/4AAQ'), true);

  assert.equal(isSafeImageUrl('/images/../secret.txt'), false);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeImageUrl(`data:image/jpeg;base64,${'A'.repeat(760_000)}`), false);
  assert.equal(isSafeImageUrl(''), false);
});

test('parseCloudinaryUrl extracts credentials from valid CLOUDINARY_URL strings', () => {
  assert.deepEqual(
    parseCloudinaryUrl('cloudinary://123456:mySecret@myCloud'),
    { cloudName: 'myCloud', apiKey: '123456', apiSecret: 'mySecret' }
  );
  assert.equal(parseCloudinaryUrl('https://example.com'), null);
  assert.equal(parseCloudinaryUrl(''), null);
});

test('slugifyCakeName produces clean URL-safe slugs', () => {
  assert.equal(slugifyCakeName('Pink Rosette Birthday Cake!'), 'pink-rosette-birthday-cake');
  assert.equal(slugifyCakeName('   '), 'custom-cake');
  assert.equal(slugifyCakeName('Crème Brûlée Cupcakes (Box of 6)'), 'creme-brulee-cupcakes-box-of-6');
});

test('createProductSchema and updateProductSchema validate payloads strictly', () => {
  const valid = createProductSchema.safeParse({
    name: 'Chocolate Truffle Pastry',
    shortDescription: 'Rich Belgian ganache pastry slice',
    description: 'Layered chocolate sponge finished with dark truffle glaze.',
    price: 120,
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/pastry.jpg',
    cloudinaryPublicId: 'dream-cake-kashmira/pastry-1',
    category: 'Pastries',
    itemType: 'pastry',
  });
  assert.equal(valid.success, true);

  const badUrl = createProductSchema.safeParse({
    name: 'Bad Cake',
    shortDescription: 'Unsafe image link test',
    price: 500,
    imageUrl: 'javascript:alert(1)',
    cloudinaryPublicId: 'bad-id',
  });
  assert.equal(badUrl.success, false);

  const emptyUpdate = updateProductSchema.safeParse({});
  assert.equal(emptyUpdate.success, false);

  const partialToggle = updateProductSchema.safeParse({ isAvailable: false });
  assert.equal(partialToggle.success, true);
  if (partialToggle.success) {
    assert.deepEqual(partialToggle.data, { isAvailable: false });
  }
});

test('buildPublicProductFilter escapes regex metacharacters and restricts to available items', () => {
  const escaped = escapeRegex('1.5 kg (special)+');
  assert.equal(escaped, '1\\.5 kg \\(special\\)\\+');

  const filter = buildPublicProductFilter({
    category: 'Cupcakes',
    search: 'choco (box)',
  });
  assert.equal(filter.isAvailable, true);
  assert.ok(filter.category instanceof RegExp);
  assert.ok(Array.isArray(filter.$or));
});

test('validateImageUpload checks MIME type, non-empty size, max size, and file signature bytes', () => {
  const jpegBytes = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const pngBytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]);
  const fakeBytes = Uint8Array.from([0x4d, 0x5a, 0x90, 0x00, 0, 0, 0, 0, 0, 0, 0, 0]); // MZ executable

  assert.deepEqual(
    validateImageUpload({ mimetype: 'image/jpeg', size: 1024, buffer: jpegBytes }),
    { valid: true }
  );
  assert.deepEqual(
    validateImageUpload({ mimetype: 'image/png', size: 1024, buffer: pngBytes }),
    { valid: true }
  );

  const badSig = validateImageUpload({ mimetype: 'image/jpeg', size: 1024, buffer: fakeBytes });
  assert.equal(badSig.valid, false);

  const tooBig = validateImageUpload({
    mimetype: 'image/jpeg',
    size: MAX_IMAGE_SIZE_BYTES + 1,
    buffer: jpegBytes,
  });
  assert.equal(tooBig.valid, false);

  const badMime = validateImageUpload({ mimetype: 'image/svg+xml', size: 512 });
  assert.equal(badMime.valid, false);
});
