# 04 — UnitsDB Browser UX

**Status: superseded** — the interactive UnitsDB browser now lives at
[unitsdb.org](https://www.unitsdb.org/).

## What changed

- The old VitePress `UnitsDBBrowser.vue` / `UnitsDBEntityDetail.vue` components
  are gone from this site.
- `src/pages/unitsdb/index.astro`, `src/pages/unitsdb/[type]/index.astro` and
  `src/pages/unitsdb/[type]/[id].astro` emit redirects to the corresponding
  unitsdb.org routes (generated from the current data in `src/data/unitsdb/`).
- The generated JSON/JSON-LD dataset is still produced here from the pinned
  UnitsDB tag by `scripts/generate-unitsdb.ts` and served at `/unitsdb/*` via
  `src/pages/unitsdb/[asset].ts`. Pages and components read the same single
  directory (`src/data/unitsdb/`); there is no separate `public/unitsdb/` copy.

## Follow-ups

- Browser UX work (search affordances, table tooltips, entity-type
  differentiation) belongs to the unitsdb.org repository, not this one.
- If `/unitsdb` data generation changes, run `npm run generate:unitsdb` and
  check `npm run check:links`.
