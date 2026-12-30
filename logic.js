function parsePrice(raw) {
  const n = raw.trim().replace(',', '.');
  return /^\d{1,7}(\.\d{1,2})?$/.test(n) ? Number(n) : 0;
}

function quoteTotal(items, cart) {
  return items.reduce((sum, x) => sum + Math.round(x.price * 100) * cart[x.id], 0) / 100;
}

module.exports = { parsePrice, quoteTotal };
