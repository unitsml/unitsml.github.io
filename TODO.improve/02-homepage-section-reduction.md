# 02 — Homepage Section Reduction

**Status: implemented** in `src/components/islands/HomePage.vue`
(`src/pages/index.astro` renders the island with `client:load`).

## Original concern

The VitePress homepage had 8 sections, duplicated stats, a thin single-card
Software section, repeated "Why UnitsML?" copy, and a heavyweight schema CTA.

## Current homepage structure

1. **Hero** — headline, tagline, two CTAs, SI pills (see track 01).
2. **Adopters** — OCX Consortium and IEC CDD cards, linking to `/who-uses-unitsml`.
3. **UnitsDB CTA** — `.unitsdb-cta-card` with live counts bound from
   `src/data/unitsdb/stats.json` (`stats.units`, `stats.quantities`, …) and a
   preview window. Counts are generated, never hardcoded.
4. **Ecosystem diagram** — `EcosystemDiagram.vue` island.
5. **How UnitsML Works** — three-step tabbed panel with a copy button.
6. **CTA strip** — compact cards for Schemas (`/schemas`), Software
   (`/software/`) and Learn (`/learn/what-is-unitsml`).

The old standalone Stats, Software and Why UnitsML sections are gone; Software
lives on `/software/`, and the schema browser link is a light card in the strip.

## Remaining notes

- Keep the section count small; new calls to action belong in the CTA strip or
  on dedicated pages.
