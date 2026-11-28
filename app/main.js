// FridayFinds v2 — rendering, state and routing.
// One job: turn the deal data into a working page. Search, category, store
// and discount filters plus a new-lows-only toggle, five sort orders, a
// cross-store comparison table, and a detail page per deal on a hash route.
// Filters also read from the URL (?q=&cat=&store=&min=&sort=&lows=1), so a
// link can open the finder already filtered.

import { DEALS, CHECKED_DAY, CATEGORIES, STORES } from './deals.js';
import { cutPercent, dollarsSaved, asMoney, blankQuery, applyQuery, listSummary, signalInfo } from './filters.js';
import { buildComparisons, comparisonSaving, comparisonVerdict } from './compare.js';

const grid = document.getElementById('deal-grid');
const countLine = document.getElementById('result-count');
const detailView = document.getElementById('detail-view');
const finderView = document.getElementById('finder-view');
const compareView = document.getElementById('compare-view');
const sharpRow = document.getElementById('sharp-row');

const query = blankQuery();

function readParams() {
  const p = new URLSearchParams(location.search);
  query.text = p.get('q') || '';
  query.category = CATEGORIES.includes(p.get('cat')) ? p.get('cat') : 'All';
  query.store = STORES.includes(p.get('store')) ? p.get('store') : 'All stores';
  query.minCut = Number.parseInt(p.get('min') || '0', 10) || 0;
  query.newLowsOnly = p.get('lows') === '1';
  const sorts = ['best-first', 'biggest-pct', 'biggest-save', 'price-asc', 'price-desc'];
  query.sort = sorts.includes(p.get('sort')) ? p.get('sort') : 'best-first';
}

function storeGlyph(store) {
  const marks = { Amazon: 'a', 'Best Buy': 'BB', Walmart: 'W', Target: 'T', Newegg: 'N' };
  return `<span class="store-glyph" aria-hidden="true">${marks[store] || store[0]}</span>`;
}

function verdictChip(deal) {
  const info = signalInfo(deal);
  return `<span class="verdict verdict-${deal.signal}" title="${info.note}">${info.label}</span>`;
}

function extraStoresLine(deal) {
  const others = deal.alsoAt || [];
  if (!others.length) return '';
  const bits = others.map((o) => `${o.store} ${asMoney(o.price)}`).join(' · ');
  return `<p class="also-line">Also: ${bits}</p>`;
}

function cardHtml(deal) {
  const pct = cutPercent(deal);
  const saved = dollarsSaved(deal);
  return `
  <article class="deal-card" data-id="${deal.id}">
    <div class="card-head">
      ${storeGlyph(deal.store)}
      <span class="card-kind">${deal.category}</span>
      ${verdictChip(deal)}
    </div>
    <h3 class="card-title"><a href="#/deal/${deal.id}">${deal.name}</a></h3>
    <p class="card-blurb">${deal.blurb}</p>
    <div class="price-row">
      <span class="price-now">${asMoney(deal.sale)}</span>
      <span class="price-was">${asMoney(deal.was)}</span>
      <span class="cut-chip">−${pct}%</span>
    </div>
    <p class="save-line">You save ${asMoney(saved)} at ${deal.store}</p>
    ${extraStoresLine(deal)}
    <p class="checked-line">Checked ${CHECKED_DAY} · ${deal.source}</p>
    <div class="card-cta">
      <a class="cta" href="${deal.storeUrl}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
      <a class="cta cta-plain" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

function paintHero(list) {
  const s = listSummary(list);
  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  set('hs-count', String(s.count));
  set('hs-lows', String(s.lows));
  set('hs-deep', s.deepest + '%');
  set('hs-big', asMoney(s.biggest));
  set('hs-total', '$' + s.total.toLocaleString('en-US'));
}

function paintSharpest() {
  const lows = DEALS.filter((d) => d.signal === 'new-low');
  sharpRow.innerHTML = lows.map((deal) => `
    <a class="sharp-card" href="#/deal/${deal.id}">
      <span class="sharp-name">${deal.name}</span>
      <span class="sharp-price">${asMoney(deal.sale)} <s>${asMoney(deal.was)}</s> <b>−${cutPercent(deal)}%</b></span>
      <span class="sharp-store">${deal.store} · checked ${CHECKED_DAY}</span>
    </a>`).join('');
}

function paintGrid() {
  const list = applyQuery(DEALS, query);
  grid.innerHTML = list.map(cardHtml).join('') ||
    '<p class="no-results">No deals match those filters. Try clearing the search or lowering the discount.</p>';
  countLine.textContent = list.length === DEALS.length
    ? `Showing all ${list.length} deals, checked ${CHECKED_DAY}.`
    : `Showing ${list.length} of ${DEALS.length} deals.`;
  paintHero(list);
}

function paintCompare() {
  const rows = buildComparisons(DEALS);
  document.getElementById('compare-wrap').innerHTML = rows.map((row) => {
    const cells = row.entries.map((e) => `
      <tr class="${e.best ? 'cheapest-row' : ''}">
        <td>${e.store}${e.best ? ' ★ cheapest' : ''}</td>
        <td>${asMoney(e.price)}</td>
        <td>${e.note}</td>
      </tr>`).join('');
    return `
    <div class="compare-card">
      <h3><a href="#/deal/${row.id}">${row.name}</a></h3>
      <p class="compare-verdict">${comparisonVerdict(row)} Comparing saves ${asMoney(comparisonSaving(row))}.</p>
      <table class="compare-table">
        <thead><tr><th>Store</th><th>Price</th><th>Note</th></tr></thead>
        <tbody>${cells}</tbody>
      </table>
    </div>`;
  }).join('');
}

function paintDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    location.hash = '#/';
    return;
  }
  paintHero(DEALS);
  const pct = cutPercent(deal);
  const saved = dollarsSaved(deal);
  const info = signalInfo(deal);
  const others = (deal.alsoAt || []).map((o) =>
    `<li>${o.store}: <strong>${asMoney(o.price)}</strong> <span class="dim">(${o.note})</span></li>`).join('');
  detailView.innerHTML = `
  <a class="back-link" href="#/">← All deals</a>
  <div class="detail-panel">
    <div class="card-head">${storeGlyph(deal.store)}<span class="card-kind">${deal.category}</span>${verdictChip(deal)}</div>
    <h2>${deal.name}</h2>
    <p class="detail-blurb">${deal.blurb}</p>
    <div class="detail-prices">
      <div><span class="d-lbl">Sale price</span><span class="price-now big">${asMoney(deal.sale)}</span></div>
      <div><span class="d-lbl">Usual price</span><span class="price-was big">${asMoney(deal.was)}</span></div>
      <div><span class="d-lbl">Discount</span><span class="cut-chip big">−${pct}%</span></div>
      <div><span class="d-lbl">You save</span><span class="save-big">${asMoney(saved)}</span></div>
    </div>
    <h3>Is it really a deal?</h3>
    <p><strong>${info.label}.</strong> ${deal.evidence}</p>
    <h3>Where this price was checked</h3>
    <p>Checked ${CHECKED_DAY}. Source: ${deal.source}.</p>
    ${others ? `<h3>Same product at other stores</h3><ul>${others}</ul>` : ''}
    <div class="card-cta">
      <a class="cta" href="${deal.storeUrl}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
      <a class="cta cta-plain" href="#/">Back to all deals</a>
    </div>
    <p class="dim">Prices move fast during the sale — confirm the price at checkout before you buy.</p>
  </div>`;
  finderView.hidden = true;
  compareView.hidden = true;
  document.getElementById('sharpest').hidden = true;
  document.getElementById('site-header').hidden = true;
  detailView.hidden = false;
  detailView.scrollIntoView();
}

function showFinder() {
  detailView.hidden = true;
  finderView.hidden = false;
  compareView.hidden = false;
  document.getElementById('sharpest').hidden = false;
  document.getElementById('site-header').hidden = false;
  paintGrid();
}

function onRoute() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) paintDetail(m[1]);
  else {
    showFinder();
    // A plain anchor deep-link (for example #deal-grid) scrolls to that part
    // of the finder after it renders, so a shared link can open the page
    // already looking at the grid or the comparison table.
    const target = location.hash ? document.querySelector(location.hash) : null;
    if (target) target.scrollIntoView();
  }
}

function bindControls() {
  const qEl = document.getElementById('f-q');
  const catEl = document.getElementById('f-cat');
  const storeEl = document.getElementById('f-store');
  const minEl = document.getElementById('f-min');
  const sortEl = document.getElementById('f-sort');
  const lowsEl = document.getElementById('f-lows');
  qEl.value = query.text;
  catEl.value = query.category;
  storeEl.value = query.store;
  minEl.value = String(query.minCut);
  sortEl.value = query.sort;
  lowsEl.checked = query.newLowsOnly;
  qEl.addEventListener('input', () => { query.text = qEl.value; paintGrid(); });
  catEl.addEventListener('change', () => { query.category = catEl.value; paintGrid(); });
  storeEl.addEventListener('change', () => { query.store = storeEl.value; paintGrid(); });
  minEl.addEventListener('change', () => { query.minCut = Number.parseInt(minEl.value, 10) || 0; paintGrid(); });
  sortEl.addEventListener('change', () => { query.sort = sortEl.value; paintGrid(); });
  lowsEl.addEventListener('change', () => { query.newLowsOnly = lowsEl.checked; paintGrid(); });
  document.getElementById('f-clear').addEventListener('click', () => {
    Object.assign(query, blankQuery());
    bindControls();
    paintGrid();
  });
}

readParams();
bindControls();
paintSharpest();
paintCompare();
window.addEventListener('hashchange', onRoute);
onRoute();
