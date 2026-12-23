# 03 — Navigation & Information Architecture

**Status: implemented** (Astro routes + `Nav.astro` / `ContentLayout.astro`).

## Original concern

The old VitePress config (`.vitepress/config.ts`) drove a flat nav, had no good
sidebar for Schemas/UnitsDB, and lacked `Get Started` visibility.

## Current implementation

- **Single nav source** — `src/components/Nav.astro` defines `navItems`
  (UnitsDB, Schemas, Docs, Learn ▾, Adopt ▾, Software, Resources, Blog, About,
  Search). Dropdowns are keyboard-accessible (`aria-haspopup` / `aria-expanded`,
  click + Enter/Space, Escape and outside-click close) and a hamburger menu
  exposes the same links below 768px.
- **Sidebars** — each page family owns its sidebar in its Astro page and passes
  it to `ContentLayout.astro`: pages (`src/pages/[...slug].astro`), Learn
  (`src/pages/learn/[slug].astro`, `learn/how-it-works.astro`), Software
  (`src/pages/software/*`), Adopt (`src/pages/adopters/[slug].astro`), Blog
  (`src/pages/blog/*`). Below 768px the sidebar becomes a `<details>`
  disclosure so content pages remain navigable on mobile.
- **Get Started** — appears in the Learn dropdown and the footer.
- **Footer** — `src/components/Footer.astro` links UnitsDB, Schemas, Docs,
  Learn, Get Started, Software, GitHub.

## Remaining notes

- Add new nav entries in `navItems` only; the desktop and mobile menus share the
  same list. Use real routes (no `.html` suffix).
