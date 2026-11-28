// FridayFinds v2 — same product, compared across stores.
// One job: take the deals that list a price at more than one store and turn
// them into comparison rows, cheapest first, so a shopper can see at a
// glance where the same item costs least. Only deals whose alsoAt entries
// were each reported by a named source appear here.

import { dollarsSaved } from './filters.js';

// One row per deal that has at least one other-store price.
export function buildComparisons(deals) {
  const rows = [];
  for (const deal of deals) {
    const others = Array.isArray(deal.alsoAt) ? deal.alsoAt : [];
    if (others.length === 0) continue;
    const entries = [{ store: deal.store, price: deal.sale, note: 'featured price', best: false }, ...others.map((o) => ({ store: o.store, price: o.price, note: o.note || '', best: false }))];
    // Cheapest first; equal prices break ties by store name, so the order
    // — and which store is marked cheapest — is the same on every run
    // instead of depending on the sort's treatment of equal keys.
    entries.sort((a, b) => a.price - b.price || a.store.localeCompare(b.store));
    entries[0].best = true;
    const spread = entries[entries.length - 1].price - entries[0].price;
    rows.push({
      id: deal.id,
      name: deal.name,
      entries,
      cheapest: entries[0],
      dearest: entries[entries.length - 1],
      spread: Math.round(spread * 100) / 100,
      was: deal.was,
    });
  }
  // Biggest dollar spread between stores first — that is where comparing pays.
  rows.sort((a, b) => b.spread - a.spread || a.name.localeCompare(b.name));
  return rows;
}

// How much a shopper saves by picking the cheapest store over the dearest.
// A row with no priced entries saves nothing instead of crashing on an
// undefined cheapest or dearest price.
export function comparisonSaving(row) {
  if (!row || !Array.isArray(row.entries) || row.entries.length === 0) return 0;
  const cheapest = row.cheapest && typeof row.cheapest.price === 'number' ? row.cheapest : row.entries[0];
  const dearest = row.dearest && typeof row.dearest.price === 'number' ? row.dearest : row.entries[row.entries.length - 1];
  return Math.max(0, Math.round((dearest.price - cheapest.price) * 100) / 100);
}

// A one-line verdict for a comparison row, used in the table caption.
// A row with no priced entries gets a plain statement instead of a
// verdict about stores that were never priced.
export function comparisonVerdict(row) {
  if (!row || !Array.isArray(row.entries) || row.entries.length === 0) return 'No other store price was checked for this item.';
  if (row.spread <= 0) return 'Same price everywhere we checked.';
  return `Cheapest at ${row.cheapest.store} — $${row.spread.toFixed(2)} less than ${row.dearest.store}.`;
}

// What the comparison section says when no deal was found at more than one
// store: a plain sentence instead of an empty table, so the section never
// renders as a blank gap.
export function comparisonEmptyMessage(rows) {
  if (Array.isArray(rows) && rows.length > 0) return '';
  return 'No product was found at more than one store, so there is nothing to compare yet — every deal above is the only checked price for its item.';
}

// The deal behind a comparison row, for linking the table back to the grid.
export function dealForRow(deals, row) {
  return deals.find((d) => d.id === row.id) || null;
}

export { dollarsSaved };
