import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCakePrice,
  getStartingPrice,
  hasMultiplePrices,
  sanitizeCustomCakeName,
  sanitizeCustomerInstructions,
} from './pricing';

test('getStartingPrice picks lowest valid variant price or falls back to base price', () => {
  assert.equal(
    getStartingPrice({
      price: 900,
      variants: [
        { label: '1 kg', price: 1050 },
        { label: '0.5 kg', price: 550 },
        { label: '1.5 kg', price: 1550 },
      ],
    }),
    550
  );

  assert.equal(getStartingPrice({ price: 750, variants: [] }), 750);
  assert.equal(getStartingPrice({ price: -10, variants: [] }), 0);
});

test('hasMultiplePrices returns true only when at least two distinct variant prices exist', () => {
  assert.equal(
    hasMultiplePrices({
      variants: [
        { label: '0.5 kg', price: 550 },
        { label: '1 kg', price: 1050 },
      ],
    }),
    true
  );

  assert.equal(
    hasMultiplePrices({
      variants: [
        { label: 'Round', price: 550 },
        { label: 'Heart', price: 550 },
      ],
    }),
    false
  );

  assert.equal(hasMultiplePrices({ variants: [] }), false);
});

test('calculateCakePrice sums variant, flavor delta, and selected toppings accurately', () => {
  const result = calculateCakePrice(550, {
    variant: { label: '1 kg', price: 1050 },
    flavor: { name: 'Chocolate', priceDelta: 100 },
    toppings: [
      { name: 'Gold Acrylic Birthday Topper', price: 60 },
      { name: 'Choco Chips Filling', price: 80 },
    ],
  });

  assert.deepEqual(result, {
    basePrice: 1050,
    flavorDelta: 100,
    toppingsTotal: 140,
    totalPrice: 1290,
  });
});

test('sanitizeCustomCakeName collapses whitespace and enforces max length', () => {
  assert.equal(
    sanitizeCustomCakeName('   Happy   Birthday   Riya   ', 40),
    'Happy Birthday Riya'
  );
  assert.equal(
    sanitizeCustomCakeName('A very very long birthday cake message exceeding limit', 15),
    'A very very lon'
  );
});

test('sanitizeCustomerInstructions normalizes line breaks and enforces max length', () => {
  assert.equal(
    sanitizeCustomerInstructions('  Eggless   please\r\n\r\n\r\nPickup at 5 PM  '),
    'Eggless please\n\nPickup at 5 PM'
  );
  assert.equal(sanitizeCustomerInstructions('1234567890', 6), '123456');
});
