# UnitsML.org UX Improvement Plan

Improvement tracks for the **Astro 7 + Vue islands + Tailwind 4 + Pagefind** site
(see `CLAUDE.md` for architecture and commands). The original VitePress-era
drafts were rewritten after the Astro migration landed; each track below records
what is implemented and where.

## Tracks

| # | Track | Status | Where |
|---|-------|--------|-------|
| 01 | [Hero Polish](01-hero-polish.md) | Implemented | `src/components/islands/HomePage.vue` |
| 02 | [Homepage Section Reduction](02-homepage-section-reduction.md) | Implemented | `src/components/islands/HomePage.vue` |
| 03 | [Navigation & IA](03-navigation-restructure.md) | Implemented | `src/components/Nav.astro`, `src/layouts/ContentLayout.astro`, `src/pages/*` |
| 04 | [UnitsDB Browser UX](04-unitsdb-browser-ux.md) | Superseded | browser now lives at unitsdb.org; `/unitsdb/*` redirects |
| 05 | [Interactivity & Animation](05-interactivity-animation.md) | Mostly implemented | `HomePage.vue`, `EcosystemDiagram.vue`, `global.css` |
| 06 | [Content Pages Polish](06-content-pages-polish.md) | Partially implemented | `src/content/**`, `src/pages/**` |
| 07 | [Dark Mode & Accessibility](07-dark-mode-polish.md) | Implemented | `src/styles/*.css`, `Nav.astro`, layouts |

## Key principle

Schemas stays as a top-level nav item — it's a core resource alongside UnitsDB.
