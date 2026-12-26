import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatInrPrice,
  sanitizeWhatsAppNumber,
} from './whatsapp';

test('sanitizeWhatsAppNumber strips spaces, pluses, and dashes', () => {
  assert.equal(sanitizeWhatsAppNumber('+91 98765-43210'), '919876543210');
  assert.equal(sanitizeWhatsAppNumber('  (91) 98200 11223 '), '919820011223');
});

test('buildWhatsAppOrderMessage includes customization options, customer instructions, and pickup location', () => {
  const msg = buildWhatsAppOrderMessage({
    name: 'Pink Rosette Birthday Cake',
    price: 1290,
    imageUrl: '/images/cake-pink-birthday.jpg',
    variantLabel: '1 kg (12-15 servings)',
    flavorName: 'Chocolate',
    customName: 'Happy Birthday Riya',
    toppings: [
      { name: 'Gold Acrylic Birthday Topper', price: 60 },
      { name: 'Choco Chips Filling', price: 80 },
    ],
    customerInstructions: 'Eggless sponge, less sugar, pickup at 6 PM',
    pickupLocation: 'Bhuipara, Pandua, Hooghly',
  });

  assert.ok(msg.includes('Hello! I am interested in ordering a cake / bakery item.'));
  assert.ok(msg.includes('Item: Pink Rosette Birthday Cake'));
  assert.ok(msg.includes('Weight / Pack: 1 kg (12-15 servings)'));
  assert.ok(msg.includes('Flavour: Chocolate'));
  assert.ok(msg.includes('Name / Card Text: Happy Birthday Riya'));
  assert.ok(
    msg.includes(
      'Toppings / Add-ons: Gold Acrylic Birthday Topper (+₹60), Choco Chips Filling (+₹80)'
    )
  );
  assert.ok(msg.includes('Special Instructions: Eggless sponge, less sugar, pickup at 6 PM'));
  assert.ok(msg.includes('Estimated Price: ₹1290'));
  assert.ok(msg.includes('Order Type: Self-pickup only (Bhuipara, Pandua, Hooghly)'));
});

test('buildProductWhatsAppUrl generates properly URL-encoded wa.me link', () => {
  const url = buildProductWhatsAppUrl('+91 98765 43210', {
    name: 'Box of 6 Assorted Cupcakes',
    price: 380,
    imageUrl: '/images/cake-pink-birthday.jpg',
    variantLabel: 'Box of 6 Cupcakes',
    customerInstructions: 'Pink & gold ribbon please',
  });

  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Item: Box of 6 Assorted Cupcakes'));
  assert.ok(decoded.includes('Weight / Pack: Box of 6 Cupcakes'));
  assert.ok(decoded.includes('Special Instructions: Pink & gold ribbon please'));
  assert.ok(decoded.includes('Estimated Price: ₹380'));
  assert.ok(decoded.includes('Self-pickup only (Bhuipara, Pandua, Hooghly)'));
});

test('buildWhatsAppUrl falls back to open wa.me share URL when number is empty', () => {
  const url = buildGeneralWhatsAppUrl('');
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.ok(decodeURIComponent(url).includes('Bhuipara, Pandua, Hooghly'));
  assert.equal(buildWhatsAppUrl('', 'Hi').startsWith('https://wa.me/?text=Hi'), true);
});

test('formatInrPrice formats Indian rupee values cleanly', () => {
  assert.equal(formatInrPrice(1650), '₹1,650');
  assert.equal(formatInrPrice(4200), '₹4,200');
});

test('buildWhatsAppOrderMessage omits inline data and blob image URLs to avoid bloated links', () => {
  const withDataUrl = buildWhatsAppOrderMessage({
    name: 'Device Uploaded Cake',
    price: 750,
    imageUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD',
  });
  assert.equal(withDataUrl.includes('Image:'), false);
  assert.equal(withDataUrl.includes('data:image/'), false);

  const withBlobUrl = buildWhatsAppOrderMessage({
    name: 'Blob Preview Cake',
    price: 750,
    imageUrl: 'blob:http://localhost:3000/1234',
  });
  assert.equal(withBlobUrl.includes('Image:'), false);
});
