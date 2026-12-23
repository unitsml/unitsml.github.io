# 06 — Content Pages Polish

**Status: partially implemented**; remaining items are normal content work.

## Implemented in the Astro site

- **Schema page** — `src/content/pages/schemas.md` uses styled `.page-links`
  cards and a schema table (now listing all seven UnitsDB collections,
  including `currencies-schema.yaml`).
- **Learn pages** — `src/content/learn/*` contain callout panels and component
  embedding (`how-it-works.mdx` renders `DataModelDiagram` through
  `src/pages/learn/how-it-works.astro`).
- **About page** — `src/content/pages/about.mdx` embeds `EcosystemDiagram`,
  `TimelineSection`, `PeopleGrid` and `FAQAccordion`; the sidebar/TOC are
  provided by `ContentLayout.astro` (with scroll-spy and reading progress).
- **Blog bylines** — `src/content.config.mjs` now parses `authors`; the post
  page (`src/pages/blog/[slug].astro`) and blog index render author + date, and
  the post emits `BlogPosting` JSON-LD.
- **Blog reading time** — not implemented (optional).

## Remaining backlog

- Reading-time estimates for blog cards/posts.
- Author initials/avatar treatment in the blog byline.
- More inline visual callouts across Learn pages where prose is long.

## Notes

- Frontmatter schema lives in `src/content.config.mjs`: blog supports
  `title`, `date`, `authors` (string array), `description`, optional `slug`.
  Adding new fields means updating the schema or they are dropped.
