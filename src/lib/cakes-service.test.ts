import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndPaginateCakes, findCakeBySlug } from './cakes-service';
import type { CakeProduct } from './types';

function makeCakeFixture(overrides: Partial<CakeProduct> = {}): CakeProduct {
  const id = overrides._id || 'cake-1';
  const slug = overrides.slug || 'signature-truffle-cake';
  return {
    _id: id,
    name: 'Signature Truffle Cake',
    slug,
    previousSlugs: [],
    shortDescription: 'Handcrafted dark ganache sponge cake.',
    description: 'Layered chocolate sponge crafted fresh in Pandua.',
    price: 550,
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/cake.jpg',
    cloudinaryPublicId: 'dream-cake-kashmira/cake-1',
    category: 'Birthday Cakes',
    itemType: 'cake',
    isAvailable: true,
    isFeatured: false,
    allowsCustomName: true,
    variants: [{ label: '500 g', price: 550 }],
    flavors: [{ name: 'Chocolate Truffle', priceDelta: 0 }],
    toppings: [{ name: 'Choco Chips', price: 40 }],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

test('filterAndPaginateCakes filters available items and supports category and search', () => {
  const dataset: CakeProduct[] = [
    makeCakeFixture({
      _id: '1',
      slug: 'rose-engagement-cake',
      name: 'Rose Engagement Cake',
      category: 'Engagement & Anniversary',
      isFeatured: true,
    }),
    makeCakeFixture({
      _id: '2',
      slug: 'chocolate-cupcake-box',
      name: 'Chocolate Cupcake Box',
      category: 'Cupcakes',
      itemType: 'cupcake',
    }),
    makeCakeFixture({
      _id: '3',
      slug: 'hidden-cake',
      name: 'Hidden Test Cake',
      isAvailable: false,
    }),
  ];

  const allRes = filterAndPaginateCakes(dataset);
  assert.equal(allRes.products.length, 2);
  assert.equal(
    allRes.products.some((c) => c.slug === 'hidden-cake'),
    false
  );

  const cupcakeRes = filterAndPaginateCakes(dataset, { category: 'Cupcakes' });
  assert.equal(cupcakeRes.products.length, 1);
  assert.equal(cupcakeRes.products[0].slug, 'chocolate-cupcake-box');

  const searchRes = filterAndPaginateCakes(dataset, { search: 'engagement' });
  assert.equal(searchRes.products.length, 1);
  assert.equal(searchRes.products[0].slug, 'rose-engagement-cake');
});

test('filterAndPaginateCakes paginates 20 items per batch cleanly', () => {
  const manyItems = Array.from({ length: 25 }, (_, index) =>
    makeCakeFixture({
      _id: `item-${index + 1}`,
      slug: `item-${index + 1}`,
      name: `Bakery Item ${index + 1}`,
      isFeatured: false,
      isAvailable: true,
    })
  );

  const batch1 = filterAndPaginateCakes(manyItems, { page: 1 });
  assert.equal(batch1.products.length, 20);
  assert.equal(batch1.pagination.total, 25);
  assert.equal(batch1.pagination.totalPages, 2);

  const batch2 = filterAndPaginateCakes(manyItems, { page: 2 });
  assert.equal(batch2.products.length, 5);
  assert.equal(batch2.products[0]._id, 'item-21');
});

test('findCakeBySlug matches current slug or previousSlugs and respects availability', () => {
  const renamed = makeCakeFixture({
    _id: '10',
    slug: 'royal-engagement-floral-cake',
    previousSlugs: ['ring-ceremony-ombre-floral-cake'],
    isAvailable: true,
  });
  const hidden = makeCakeFixture({
    _id: '11',
    slug: 'hidden-special-cake',
    isAvailable: false,
  });
  const list = [renamed, hidden];

  assert.equal(findCakeBySlug(list, 'royal-engagement-floral-cake')?._id, renamed._id);
  assert.equal(findCakeBySlug(list, 'ring-ceremony-ombre-floral-cake')?._id, renamed._id);
  assert.equal(findCakeBySlug(list, 'hidden-special-cake'), null);
  assert.equal(
    findCakeBySlug(list, 'hidden-special-cake', { includeUnavailable: true })?._id,
    hidden._id
  );
});
