// FridayFinds v2 — deal maths and filtering.
// One job: pure functions over the deal list. No DOM here, so the numbers
// the page shows and the numbers the filters use can never drift apart.

import { SIGNALS } from './deals.js';

// How much cheaper is the sale price, as a whole percent off the list price.
export function cutPercent(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  const cut = ((deal.was - deal.sale) / deal.was) * 100;
  return Math.max(0, Math.round(cut));
}

// Dollars saved at the sale price, rounded to cents.
export function dollarsSaved(deal) {
  return Math.max(0, Math.round((deal.was - deal.sale) * 100) / 100);
}

// "$1,299.99" — always two decimals, always a dollar sign.
export function asMoney(value) {
  const n = Number(value) || 0;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Rank key for the "best deals first" sort: new lows first, then the
// biggest percentage cut, then the biggest dollar saving.
export function dealScore(deal) {
  const rank = { 'new-low': 0, strong: 1, routine: 2 }[deal.signal] ?? 2;
  return rank * 100000 + (100 - cutPercent(deal)) * 100 + (1000 - Math.min(1000, dollarsSaved(deal)));
}

export const SORTS = {
  'best-first': { label: 'Best deals first', key: (d) => dealScore(d) },
  'biggest-pct': { label: 'Biggest % off', key: (d) => -cutPercent(d) },
  'biggest-save': { label: 'Biggest $ saving', key: (d) => -dollarsSaved(d) },
  'price-asc': { label: 'Price: low to high', key: (d) => d.sale },
  'price-desc': { label: 'Price: high to low', key: (d) => -d.sale },
};

// Everything the filter bar can ask for, in one object.
export function blankQuery() {
  return { text: '', category: 'All', store: 'All stores', minCut: 0, newLowsOnly: false, sort: 'best-first' };
}

export function matches(deal, q) {
  if (q.newLowsOnly && deal.signal !== 'new-low') return false;
  if (q.category !== 'All' && deal.category !== q.category) return false;
  if (q.store !== 'All stores' && deal.store !== q.store) return false;
  if (cutPercent(deal) < q.minCut) return false;
  if (q.text) {
    const hay = (deal.name + ' ' + deal.blurb + ' ' + deal.category + ' ' + deal.store).toLowerCase();
    const words = q.text.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.every((w) => hay.includes(w))) return false;
  }
  return true;
}

export function applyQuery(deals, q) {
  const sort = SORTS[q.sort] || SORTS['best-first'];
  return deals
    .filter((d) => matches(d, q))
    .slice()
    .sort((a, b) => {
      const ka = sort.key(a);
      const kb = sort.key(b);
      return ka < kb ? -1 : ka > kb ? 1 : a.name.localeCompare(b.name);
    });
}

// Summary numbers for the hero strip, computed from a (possibly filtered) list.
export function listSummary(deals) {
  let deepest = 0;
  let biggest = 0;
  let total = 0;
  let lows = 0;
  for (const d of deals) {
    deepest = Math.max(deepest, cutPercent(d));
    biggest = Math.max(biggest, dollarsSaved(d));
    total += dollarsSaved(d);
    if (d.signal === 'new-low') lows += 1;
  }
  return {
    count: deals.length,
    deepest,
    biggest: Math.round(biggest),
    total: Math.round(total),
    lows,
  };
}

// The badge text and explainer for one deal's honesty signal.
export function signalInfo(deal) {
  return SIGNALS[deal.signal] || SIGNALS.strong;
}
