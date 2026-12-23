# 05 — Interactivity & Animation

**Status: mostly implemented** across the Vue islands and global styles.

## Current implementation

- **How It Works code panel transition** — `<Transition name="step-fade">` in
  `src/components/islands/HomePage.vue`.
- **Code copy button** — `copyStepCode()` and the copy button in the step panel
  header.
- **Ecosystem diagram** — `src/components/islands/EcosystemDiagram.vue` has
  hover/active connection highlighting and clickable nodes; it renders as an
  island on the homepage and `/software/`.
- **Timeline / people / FAQ** — `TimelineSection.vue`, `HistoryTimeline.vue`,
  `PeopleGrid.vue` and `FAQAccordion.vue` provide collapsible/accessible
  interaction on About, History and FAQ content.
- **Reduced motion** — `@media (prefers-reduced-motion: reduce)` in
  `src/styles/global.css` disables hero/step/card animations and transitions.

## Remaining backlog

- Optional scroll-reveal on content pages (`.reveal` helper exists in
  `global.css`; not wired to an observer everywhere).
- Any new animation must be CSS-based and covered by the reduced-motion block,
  and must not replace semantic links with click-only controls.

## Notes

- Vue islands are hydrated explicitly in Astro pages (`client:load`,
  `client:idle`, `client:visible`). If an island is not hydrated, its buttons
  do nothing — check the `client:*` directive on the page that renders it.
