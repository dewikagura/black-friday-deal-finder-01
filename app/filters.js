// FridayFinds — filtering, sorting and deal maths.
// Pure functions over the deal list: no DOM here, so the rules are easy to
// test and the numbers on every card always add up. Prices are plain numbers;
// the discount and the saving are computed from them, never typed in by hand.

/** Whole-percent discount of a deal, from its two prices. */
export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.sale) return 0;
  return Math.round(((deal.was - deal.sale) / deal.was) * 100);
}

/** Dollars saved, rounded to cents. */
export function savedUsd(deal) {
  return Math.round((deal.was - deal.sale) * 100) / 100;
}

/** Money as a shopper reads it: $1,049 or $229.99, no trailing .00. */
export function money(n) {
  const s = n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return '$' + (s.endsWith('.00') ? s.slice(0, -3) : s);
}

/**
 * Does one deal match the shopper's current filters?
 * query matches the name, store or category; category and store are exact;
 * minPct keeps only deals at least that deep a cut.
 */
export function dealMatches(deal, state) {
  const q = (state.query || '').trim().toLowerCase();
  if (q) {
    const hay = (deal.name + ' ' + deal.store + ' ' + deal.category).toLowerCase();
    if (!hay.includes(q)) return false;
  }
  if (state.category && state.category !== 'All' && deal.category !== state.category) return false;
  if (state.store && state.store !== 'All stores' && deal.store !== state.store) return false;
  if (state.minPct && discountPct(deal) < state.minPct) return false;
  return true;
}

/** Sort a filtered list by the shopper's chosen order. */
export function sortDeals(list, sort) {
  const rows = [...list];
  const byPct = (a, b) => discountPct(b) - discountPct(a);
  const bySaved = (a, b) => savedUsd(b) - savedUsd(a);
  const byPriceAsc = (a, b) => a.sale - b.sale;
  const byPriceDesc = (a, b) => b.sale - a.sale;
  const byNewLowFirst = (a, b) => {
    const rank = { 'new-low': 0, strong: 1, routine: 2 };
    return (rank[a.signal] ?? 3) - (rank[b.signal] ?? 3) || byPct(a, b);
  };
  switch (sort) {
    case 'biggest-pct': return rows.sort(byPct);
    case 'biggest-save': return rows.sort(bySaved);
    case 'price-asc': return rows.sort(byPriceAsc);
    case 'price-desc': return rows.sort(byPriceDesc);
    case 'best-first':
    default: return rows.sort(byNewLowFirst);
  }
}

/** Apply the whole filter pipeline: match, then sort. */
export function applyFilters(deals, state) {
  return sortDeals(deals.filter((d) => dealMatches(d, state)), state.sort || 'best-first');
}

/** Header numbers for the current view: how many deals, deepest cut, most saved. */
export function viewStats(list) {
  if (!list.length) return { count: 0, deepest: 0, mostSaved: 0, totalSaved: 0 };
  return {
    count: list.length,
    deepest: Math.max(...list.map(discountPct)),
    mostSaved: Math.max(...list.map(savedUsd)),
    totalSaved: Math.round(list.reduce((t, d) => t + savedUsd(d), 0)),
  };
}
