# FridayFinds — Black Friday 2026 Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/dewikagura/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/dewikagura/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday deal finder for [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01): 30 real deals at Amazon, Best Buy, Walmart and Target, each with its product, store, link to the product at that store, sale price, usual price, discount, and the day and source its price was checked. Search and filters by category, store and discount all work, plus five sort orders and a detail page for every deal with an honest verdict on whether it is really a deal.

## How the deals were checked

Every deal was found and checked by hand on 27 November 2026. The price was read in the store's own announcement or in a deals report that names the store, and the source and its check date are written on every card. A deal is marked **NEW LOW** when it is the lowest price the source has tracked, **STRONG DEAL** when the cut is big against a stable list price, and **ROUTINE SALE** when the cut is modest or comes around in most sales. Prices move fast during Black Friday week — the site says so on every deal, and shoppers should confirm the price at checkout.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080 (serve.ts is only for local viewing)
```

Or open `app/index.html` straight from the files — the site is plain static files with no build step and no network at run time.

## Layout

- `app/index.html` — the page: header with deal stats, search and filter controls, the deal grid, and the detail view.
- `app/data.js` — the 30 deals: product, store, store link, prices, verdict signal, evidence and source.
- `app/filters.js` — the filter, sort and deal-maths rules, as pure functions.
- `app/main.js` — rendering, state and the hash route for each deal's detail page.
- `app/style.css` — the whole look, one file, no imports.
- `main.ts` — the hand-in program (Node 22, standard library only): copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `buildDossier`.
- `screenshots/` — 4 real browser renders of the site.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

FridayFinds is an independent guide, not affiliated with Amazon, Best Buy, Walmart, Target, or any brand shown here. Store names are used only to say where a price was found.

---

Built for make.fun — ref `6t1r9fj9`
