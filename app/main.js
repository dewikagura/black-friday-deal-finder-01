// FridayFinds — the deal finder's rendering and state.
// One job: turn the deal data into a working page. Search, category, store
// and discount filters, five sort orders, and a detail page per deal on a
// hash route. Filters also read from the URL (?q=&cat=&store=&min=&sort=),
// so a link can open the finder already filtered.

import { DEALS, CHECKED_DAY, CATEGORIES, STORES, SIGNALS } from './data.js';
import { discountPct, savedUsd, money, applyFilters, viewStats } from './filters.js';

const grid = document.getElementById('grid');
const countLine = document.getElementById('count-line');
const detail = document.getElementById('detail');
const listView = document.getElementById('list-view');

const state = {
  query: '',
  category: 'All',
  store: 'All stores',
  minPct: 0,
  sort: 'best-first',
};

function readUrl() {
  const p = new URLSearchParams(location.search);
  state.query = p.get('q') || '';
  state.category = CATEGORIES.includes(p.get('cat')) ? p.get('cat') : 'All';
  state.store = STORES.includes(p.get('store')) ? p.get('store') : 'All stores';
  state.minPct = Number.parseInt(p.get('min') || '0', 10) || 0;
  const sorts = ['best-first', 'biggest-pct', 'biggest-save', 'price-asc', 'price-desc'];
  state.sort = sorts.includes(p.get('sort')) ? p.get('sort') : 'best-first';
}

function signalBadge(deal) {
  const s = SIGNALS[deal.signal] || SIGNALS.strong;
  return `<span class="badge badge-${deal.signal}" title="${s.note}">${s.label}</span>`;
}

function storeMark(store) {
  const letters = { Amazon: 'a', 'Best Buy': 'BB', Walmart: 'W', Target: 'T' };
  return `<span class="store-mark" aria-hidden="true">${letters[store] || store[0]}</span>`;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const saved = savedUsd(deal);
  const also = (deal.alsoAt || [])
    .map((a) => `${a.store} ${money(a.price)}`)
    .join(' · ');
  return `
  <article class="card" data-id="${deal.id}">
    <div class="card-top">
      ${storeMark(deal.store)}
      <span class="card-cat">${deal.category}</span>
      ${signalBadge(deal)}
    </div>
    <h3 class="card-name"><a href="#/deal/${deal.id}">${deal.name}</a></h3>
    <p class="card-blurb">${deal.blurb}</p>
    <div class="card-prices">
      <span class="sale">${money(deal.sale)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="card-save">You save ${money(saved)} at ${deal.store}</p>
    ${also ? `<p class="card-also">Also: ${also}</p>` : ''}
    <p class="card-checked">Checked ${CHECKED_DAY} · ${deal.source}</p>
    <div class="card-actions">
      <a class="btn" href="${deal.storeUrl}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
      <a class="btn btn-ghost" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

function renderStats(list) {
  const s = viewStats(list);
  const el = document.getElementById('stat-deals');
  if (el) el.textContent = s.count;
  const deep = document.getElementById('stat-deep');
  if (deep) deep.textContent = s.deepest + '%';
  const most = document.getElementById('stat-most');
  if (most) most.textContent = money(s.mostSaved);
  const total = document.getElementById('stat-total');
  if (total) total.textContent = '$' + s.totalSaved.toLocaleString('en-US');
}

function renderList() {
  const list = applyFilters(DEALS, state);
  grid.innerHTML = list.map(dealCard).join('') ||
    '<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>';
  countLine.textContent = list.length === DEALS.length
    ? `Showing all ${list.length} deals, checked ${CHECKED_DAY}.`
    : `Showing ${list.length} of ${DEALS.length} deals.`;
  renderStats(list);
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    location.hash = '#/';
    return;
  }
  // The header stats describe the whole catalogue, even on a detail page.
  renderStats(DEALS);
  const pct = discountPct(deal);
  const saved = savedUsd(deal);
  const s = SIGNALS[deal.signal] || SIGNALS.strong;
  const also = (deal.alsoAt || []).map((a) =>
    `<li>${a.store}: <strong>${money(a.price)}</strong> <span class="muted">(${a.note})</span></li>`).join('');
  detail.innerHTML = `
  <a class="back" href="#/">← All deals</a>
  <div class="detail-card">
    <div class="card-top">${storeMark(deal.store)}<span class="card-cat">${deal.category}</span>${signalBadge(deal)}</div>
    <h2>${deal.name}</h2>
    <p class="detail-blurb">${deal.blurb}</p>
    <div class="detail-prices">
      <div><span class="lbl">Sale price</span><span class="sale big">${money(deal.sale)}</span></div>
      <div><span class="lbl">Usual price</span><span class="was big">${money(deal.was)}</span></div>
      <div><span class="lbl">Discount</span><span class="pct big">−${pct}%</span></div>
      <div><span class="lbl">You save</span><span class="save big">${money(saved)}</span></div>
    </div>
    <h3>Is it really a deal?</h3>
    <p><strong>${s.label}.</strong> ${deal.evidence}</p>
    <h3>Where this price was checked</h3>
    <p>Checked ${CHECKED_DAY}. Source: ${deal.source}.</p>
    ${also ? `<h3>Same product at other stores</h3><ul>${also}</ul>` : ''}
    <div class="card-actions">
      <a class="btn" href="${deal.storeUrl}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
      <a class="btn btn-ghost" href="#/">Back to all deals</a>
    </div>
    <p class="muted">Prices move fast during the sale — confirm the price at checkout before you buy.</p>
  </div>`;
  listView.hidden = true;
  detail.hidden = false;
  window.scrollTo(0, 0);
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    renderDetail(m[1]);
  } else {
    detail.hidden = true;
    listView.hidden = false;
    renderList();
  }
}

function wireControls() {
  const q = document.getElementById('q');
  const cat = document.getElementById('cat');
  const store = document.getElementById('store');
  const min = document.getElementById('min');
  const sort = document.getElementById('sort');
  q.value = state.query;
  cat.value = state.category;
  store.value = state.store;
  min.value = String(state.minPct);
  sort.value = state.sort;
  q.addEventListener('input', () => { state.query = q.value; renderList(); });
  cat.addEventListener('change', () => { state.category = cat.value; renderList(); });
  store.addEventListener('change', () => { state.store = store.value; renderList(); });
  min.addEventListener('change', () => { state.minPct = Number.parseInt(min.value, 10) || 0; renderList(); });
  sort.addEventListener('change', () => { state.sort = sort.value; renderList(); });
  document.getElementById('clear').addEventListener('click', () => {
    Object.assign(state, { query: '', category: 'All', store: 'All stores', minPct: 0, sort: 'best-first' });
    wireControls();
    renderList();
  });
}

readUrl();
wireControls();
window.addEventListener('hashchange', route);
route();
