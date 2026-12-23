# 07 — Dark Mode & Accessibility Polish

**Status: implemented** (plus ongoing checks).

## Current implementation

- **Theme** — `SiteHead.astro` applies the stored/system theme before paint;
  `Nav.astro` toggles `html.dark` and updates `meta[name="theme-color"]`.
  Tokens live in `src/styles/global.css` and `src/styles/tailwind.css`
  (`@theme dark`), so both layouts — BaseLayout and ContentLayout — share the
  same bootstrap and fonts.
- **Focus indicators** — global `:focus-visible` outlines for links, buttons,
  summary, inputs and `[tabindex]` in `global.css`; the nav dropdown toggles,
  theme toggle, hamburger and sidebar links are all keyboard reachable.
- **Skip link** — every layout starts with `<a class="skip-link"
  href="#main-content">` and main content carries `id="main-content"
  tabindex="-1"`.
- **Mobile navigation** — `Nav.astro` hamburger with `aria-expanded` /
  `aria-controls`, `<details>` mobile dropdown groups, Escape closes and returns
  focus; `ContentLayout.astro` exposes the sidebar in a mobile `<details>`
  disclosure.
- **Reduced motion** — `@media (prefers-reduced-motion: reduce)` disables
  animations/transitions in `global.css`.
- **UnitsDB browser components** are no longer on this site (they live at
  unitsdb.org), so the old browser-specific dark-mode/ARIA items are moot.

## Remaining checks

- Run an automated accessibility audit (e.g. axe/Lighthouse) on the built site
  when UI changes land; pay attention to contrast in dark mode and focus order
  in the mobile menu.
