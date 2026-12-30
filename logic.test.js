const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePrice, quoteTotal } = require('./logic');

test('parsePrice handles valid prices', () => {
  assert.strictEqual(parsePrice('123.45'), 123.45);
  assert.strictEqual(parsePrice('123,45'), 123.45);
});

test('parsePrice handles invalid prices', () => {
  assert.strictEqual(parsePrice('abc'), 0);
  assert.strictEqual(parsePrice('12345678'), 0); // Too many digits
});

test('quoteTotal calculates correct totals', () => {
  const items = [
    { id: 1, price: 10.5 },
    { id: 2, price: 20.0 },
  ];
  const cart = { 1: 2, 2: 1 };
  assert.strictEqual(quoteTotal(items, cart), 41.0);
});

test('quoteTotal handles edge case with zero quantities', () => {
  const items = [
    { id: 1, price: 10.5 },
    { id: 2, price: 20.0 },
  ];
  const cart = { 1: 0, 2: 0 };
  assert.strictEqual(quoteTotal(items, cart), 0.0);
});
