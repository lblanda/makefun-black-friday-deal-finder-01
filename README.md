# The Friday Ledger — Black Friday deals, checked today

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/lblanda/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/lblanda/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

The Friday Ledger is a Black Friday and Cyber Monday deal finder: 26 deals at 5 stores, each price read on Saturday 28 November 2026 from a deals source that names the store, each with its sale price, usual price, discount, store link and check time — and an honest verdict on whether it is really a deal.

The 26 deals split 7 new lows, 13 strong prices and 6 routine sales, across Tech (11), Gaming (5), Audio (4), Home (3) and Toys (3), at Amazon, Best Buy, Walmart, Target and Kohl's. Total savings if you bought them all: $6,108.94.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network: the site is static files under `app/`.

## What it does

- **Search and filters that work** — search by product, store or category; filter by category, store and minimum discount; sort by biggest discount, biggest dollar saving, lowest price, or new lows first. The filter state lives in the address (`#/?q=lego&category=Toys`), so a filtered view has its own link.
- **An honest verdict on every deal** — *New low* (the lowest price we have seen), *Strong price* (a genuine cut, near the best), or *Routine sale* (on sale, but a small cut or a price that comes around often), with a one-line note saying why.
- **Same product, several stores** — the AirPods Pro 3 detail page compares its price at Amazon, Best Buy, Walmart and Target.
- **A phone layout** — the cards stack to one column and the filters stack too.

## How the deals were checked

Every price was read in the build session on 28 November 2026 from The Shortcut's Black Friday deals page (prices checked Friday afternoon, 27 Nov), Hunt4Freebies' Best Black Friday Deals 2026 live list (updated 28 Nov), and Tech Research Online's Black Friday 2026 roundup (27 Nov). Each deal's card names its source and the time it was checked. Store links open that store's search for the product, so the live price and stock can be checked there. No price here comes from a store or source that did not show it.

## Screenshots

Four real renders of the site's own code, staged by `shots.json`:

1. **1-deals.jpg** — the deal list on desktop: 26 deals sorted by biggest discount, filters across the top.
2. **2-filtered.jpg** — search for "lego" with the Toys filter on: the three LEGO deals, and the count showing 3 of 26.
3. **3-deal.jpg** — one deal's page: AirPods Pro 3, with its verdict, evidence, and the four-store price comparison.
4. **4-phone.jpg** — the list at a phone's size (390 × 844).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts` (the kit's copy, unchanged).
