# FridayFinds — Black Friday 2026 Deal Finder

![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)
![Rank](https://make.fun/badge/black-friday-deal-finder-01/dewikagura/black-friday-deal-finder-01/rank.svg)
![Reward](https://make.fun/badge/black-friday-deal-finder-01/dewikagura/black-friday-deal-finder-01/reward.svg)

A static deal finder for Black Friday and Cyber Monday 2026, built for the
[make.fun bounty](https://make.fun/bounty/black-friday-deal-finder-01).

## What it is

54 real deals, found and checked by hand on 28 November 2026 — each with its
product, store, store link, sale price, usual price, discount and the time its
price was checked. Every deal carries an honest verdict: **NEW LOW** (lowest
price the source has tracked), **STRONG DEAL** (a big cut on a stable list
price), or **ROUTINE SALE** (a modest or recurring cut).

The finder also compares the same product across stores: five products were
found at more than one store, and the comparison table shows where each one
costs least and what comparing is worth.

## How it works

- Search, and filter by category, store and discount, with a "New lows only"
  toggle and five sort orders — all client-side, all working from static files.
- A detail page for every deal (hash routes) with the full verdict, the source
  that reported the price, and the same product at other stores.
- No network requests: the deals live in `app/deals.js`, the styles in
  `app/styles.css`, the logic split into `app/main.js`, `app/filters.js` and
  `app/compare.js` — one clear job per file.

## How deals were checked

Each price was read in a deals report that names the store — The Shortcut,
WIRED, TrendThread, Benzinga/TradingView, Popular Science, MacRumors,
TechResearchOnline, ComicBook and BuzzFeed — and the report and its date are
written on every card. Nothing here is invented: a deal with no named source
was left out. Prices move fast during Black Friday week, so every card tells
the shopper to confirm the price at checkout.

FridayFinds is an independent guide, not affiliated with Amazon, Best Buy,
Walmart, Target, Newegg, or any brand shown. Store links go to each store's
own search for the product.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Or serve the site directly: any static server with `app/` at its root, then
open `app/index.html`.

## Layout

- `app/index.html` — the page: header stats, the sharpest-deals band, search
  and filter controls, the deal grid, the cross-store comparison, and the
  detail view.
- `app/deals.js` — the 54 deals: product, store, store link, prices, verdict
  signal, evidence, source, and other-store prices where found.
- `app/filters.js` — deal maths, filtering and sorting, as pure functions.
- `app/compare.js` — same-product comparison rows, cheapest first.
- `app/main.js` — rendering, state, URL params, and the hash route for each
  deal's detail page.
- `app/styles.css` — the whole look, one file, no imports.
- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `app/` and `screenshots/` to the output directory and writes `dossier.json`
  with the kit's `buildDossier`.
- `screenshots/` — 4 real browser renders of the site.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).

---
Built for the make.fun Black Friday deal finder bounty. Referral: `6t1r9fj9`.
