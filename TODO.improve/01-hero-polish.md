# 01 — Hero Polish

**Status: implemented** in `src/components/islands/HomePage.vue`.

## Original concern

The VitePress-era hero had a scrolling ticker between logo and headline, three
competing CTAs, generic floating shapes, an invisible grid background, and a
flat headline accent.

## Current implementation (Astro / Vue island)

- **Visual hierarchy** — logo → headline → tagline → CTAs → static SI unit pills
  (`.hero-pills`), with the decorative SI dimension symbols behind the content.
  The scrolling ticker is gone.
- **Two CTAs** — `Learn about UnitsML` (`/learn/what-is-unitsml`) and
  `Explore UnitsDB` (`https://www.unitsdb.org/`), inside `.home-hero-actions`.
- **Domain-specific ambient motion** — the floating shapes were replaced by the
  collectable SI dimension symbols (`dimSymbols` / `.hero-dim`), tied to the
  UnitsML data model.
- **Grid background** — `.hero-grid-bg` uses a masked 48px grid so it reads as
  purposeful structure rather than invisible noise.
- **Headline accent** — gradient text animation on `.home-hero h1 .accent`
  (honours `prefers-reduced-motion` in `src/styles/global.css`).

## Remaining notes

- Keep the two CTA links pointed at real routes (`/learn/what-is-unitsml`, no
  `.html` suffix); `npm run check:links` verifies them on every build.
