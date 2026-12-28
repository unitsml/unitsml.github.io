# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UnitsML.org is the official website for the UnitsML project — an authoritative mechanism for encoding scientific units of measure. The site is built with **Astro 7** (static output) with **Vue 3 islands**, **Tailwind CSS 4**, and **Pagefind** full-text search, deployed to **GitHub Pages** by `.github/workflows/build_deploy.yml`.

## Commands

```bash
npm install                # install dependencies
npm run dev                # vendor the playground runtime, then Astro dev server with hot reload
npm run vendor:unitsml     # vendor the pinned npm `unitsml` browser graph into public/vendor/unitsml (also run by build)
npm run generate:unitsdb   # regenerate src/data/unitsdb from the pinned unitsdb tag (also run by build)
npm run build              # vendor the runtime + generate unitsdb data + astro build + NewsML-G2 feed + pagefind --site dist
npm run preview            # preview the production build
npm run check:links        # verify every internal href/src in dist/**/*.html resolves
npm run check:search       # smoke-check Pagefind UI assets/index and indexing scope
npm run check:playground   # Playwright: drive /playground/ in headless Chromium against dist/ (needs `npx playwright install chromium`)
npm run check:conformance  # site baseline: required routes, footer chrome, internal links
```

- `npm run build` requires network access on the first run (downloads the pinned
  UnitsDB tag archive, cached under `node_modules/.cache/unitsdb/`, and installs
  the pinned `unitsml` npm release into a scratch directory for the playground).
- `UNITSDB_REF` overrides the pinned tag (default `v2.2.8`); `UNITSDB_SOURCE_DIR`
  points at a local unpacked unitsdb checkout for development.
- The playground runtime pin is `PINNED_VERSION` in `scripts/vendor-unitsml.mjs`
  (`--version` overrides it for one run); move it deliberately, with the
  `unitsml` release it tracks.

## Architecture

- **Astro** (`astro.config.mjs`): `site: 'https://unitsml.org'`, Vue + MDX + sitemap
  integrations, `@tailwindcss/vite`, and the `remark-unitsdb-stats` remark plugin.
- **Layouts**:
  - `src/layouts/BaseLayout.astro` — home / 404; includes `SiteHead`, skip link, Nav, Footer, `EasterEggs`.
  - `src/layouts/ContentLayout.astro` — all documentation/content pages (sidebar, TOC scroll-spy, reading progress, mobile sidebar disclosure); includes `SiteHead`, skip link, Nav, Footer.
  - `src/layouts/Redirect.astro` — minimal redirect page (`noindex`) used for moved routes.
- **Shared head**: `src/components/SiteHead.astro` — title/description, canonical URL, Open Graph/Twitter cards, favicons, manifest, theme bootstrap, Unbounded font, RSS discovery, JSON-LD (`WebSite`, `Organization`, plus per-page `jsonLd`).
- **Navigation**: `src/components/Nav.astro` — desktop nav with keyboard-accessible dropdowns (`aria-haspopup`/`aria-expanded`, Escape/outside-click close) and a mobile hamburger menu. `src/components/Footer.astro`.
- **Content collections** (`src/content.config.mjs`): `pages`, `blog` (schema includes `authors`, `slug`), `learn`, `software`, `adopters` — all glob loaders over `src/content/*` (`.md`/`.mdx`).
- **Pages** (`src/pages/`): `index.astro` (home, `HomePage.vue` island), `[...slug].astro` (pages), `learn/[slug].astro`, `learn/how-it-works.astro`, `about.astro`, `history.astro`, `software/index.astro`, `software/[slug].astro`, `adopters/[slug].astro`, `blog/index.astro`, `blog/[slug].astro`, `search.astro`, `404.astro`, `rss.xml.ts`, and `unitsdb/*` (redirects + JSON asset endpoint).
- **Vue islands** (`src/components/islands/`): `HomePage.vue`, `EcosystemDiagram.vue`, `DataModelDiagram.vue`, `TimelineSection.vue`, `HistoryTimeline.vue`, `PeopleGrid.vue`, `FAQAccordion.vue`, `EasterEggs.vue`, `WappiMascot.vue`, `LiquidLogo.vue`, `Logo3DWireframe.vue`, `NavScrollHandler.vue`, etc.
- **Styles**: `src/styles/tailwind.css` (Tailwind 4 `@theme` tokens, dark-mode tokens) and `src/styles/global.css` (legacy `--vp-*` tokens, shared component styles, focus/skip-link styles).
- **Brand colors**: navy `#2d2c69`, teal `#30dfc0`, blue `#57a0fe`.
- **Data layer**:
  - `src/data/projects.ts` — software project definitions (`software/index.astro`).
  - `src/data/unitsdb/` — **generated** UnitsDB JSON + JSON-LD (single location read by pages, `stats.json` by components/content, and served at `/unitsdb/*` by `src/pages/unitsdb/[asset].ts`). Do not hand-edit; regenerate with `npm run generate:unitsdb`.
  - `scripts/generate-unitsdb.ts` — reads the pinned UnitsDB release tag (v2.2.8) and writes `src/data/unitsdb/`. Deterministic for a given ref.
- **Stats in content**: components import `src/data/unitsdb/stats.json`; Markdown/MDX content uses `@@unitsdb.<key>@@` tokens substituted at build time by `scripts/remark-unitsdb-stats.mjs` (e.g. `@@unitsdb.total@@`). Do not hardcode UnitDB counts.
- **Search**: Pagefind (`pagefind --site dist` runs after `astro build`). Content pages mark `<main data-pagefind-body>`; redirect/utility pages are excluded (no body marker, or `data-pagefind-ignore`).
- **Playground** (`src/content/pages/playground.md`, frontmatter `playground: true`): the page imports the published `unitsml` npm package at runtime through an import map; nothing is bundled by Vite.
  - `scripts/vendor-unitsml.mjs` (run by `npm run build`/`dev`) installs the pinned release into a scratch directory, resolves the module graph with the `browser` export condition (Node's resolver, as unitsml-ts's `scripts/smoke-browser.mjs` does), refuses `node:*` imports, copies the packages the graph touches into `public/vendor/unitsml/node_modules/` and writes `importmap.json` + `manifest.json` (version, package versions, the import map's sha256). `public/vendor/` is gitignored (`vendor/` rule): it is build output, like `src/data/unitsdb/` is generated, and about 40 MB.
  - `src/pages/[...slug].astro` reads `importmap.json` and inlines it as the first script in `<head>` (`SiteHead`/`ContentLayout` `importmap` prop): an import map must precede every module script in the document, so it cannot live in the body next to the page.
  - `public/playground/playground.mjs` is the page's module script: `parse`, `toXml`, `toMathmlString`, `Quantity.parse(...).convertTo(...)` with the equivalence select. Every result is written with `textContent`; never `innerHTML` (unit text is user input).
  - `scripts/playground-smoke.mjs` (`npm run check:playground`, run by `links.yml` after `npx playwright install --with-deps chromium`) serves `dist/` and drives `/playground/` in headless Chromium: default render, a typed expression, an equivalence conversion, a refused expression reported as text, the import map ahead of any module script, and no failed request or page error.

## Site fundamentals

- `public/robots.txt` points at `https://unitsml.org/sitemap-index.xml` (generated by `@astrojs/sitemap`).
- The Schemas page is served at `/schema` (`src/content/pages/schema.md`); link to it as
  `/schema`. `/schemas/` is a stale GitHub Pages 404 that survives redeploys even though
  `dist/schemas/index.html` is in the deployed artifact, so links must use `/schema`.
- `src/pages/rss.xml.ts` emits the blog feed; `SiteHead` advertises it via `<link rel="alternate">`.
- `scripts/emit-newsml.mjs` (run by `npm run build` after `astro build`) emits the
  NewsML-G2 tree to `dist/news-data/` — `newsml.xml` index plus
  `articles/<date>-<slug>/newsml.xml` and `body.md` — using the `newsmlg2`
  package (`emitNewsml` + `loadMarkdownPosts` + `validateOutput`). Config lives
  in `spoke.yaml` (`id: unitsml`, `guidPrefix: urn:calconnect:news:`,
  `postsPath: blog`). Each post is given its real canonical URL
  (`<base>/blog/<id>/`, the Astro content-collection id) and `@@unitsdb.*@@`
  tokens are substituted in the feed body. The build fails if
  `validateOutput` reports errors; `validateOutput` must be passed the spoke's
  `guidPrefix` (its default is the Ribose one).
- The blog index and the footer link the feeds (`/rss.xml`, `/news-data/newsml.xml`)
  as icon + name links.
- `src/content/pages/terms.md` is served at `/terms/`; the old `/tos` route is a
  redirect page (`src/pages/tos.astro` → `Redirect.astro`) excluded from the
  sitemap via `SITEMAP_EXCLUDED_PATHS` in `astro.config.mjs`.
- `public/site.webmanifest` carries the site name/theme color.
- `src/pages/404.astro` is emitted as `dist/404.html` with `noindex`. Noindex pages
  emit no `<link rel="canonical">` (`SiteHead.astro`): the pathname a 404 is built
  at is not a route the site serves.
- `src/components/Footer.astro` carries the publisher chrome: "UnitsML is developed
  in CalConnect TC UNITS" linking calconnect.org, `Copyright © 2026 CalConnect`,
  the CC BY 4.0 content licence and MIT code licence links, links to Privacy,
  Terms and Blog, and the feed links.

## CI/CD

- `.github/workflows/build_deploy.yml` — Node 24 `npm ci` + `npm run build`, then the `Site conformance check` step (`npm run check:conformance`, i.e. `scripts/site-conformance-check.mjs` — copied from `riboseinc/site-template`, run with `--owner CalConnect --owner-url https://www.calconnect.org --attribution "developed in CalConnect"`), before deploying `dist/` to GitHub Pages on `main`. Every check must pass or skip.
- `.github/workflows/links.yml` — builds, runs `npm run check:links` and `npm run check:search`, then `npm run check:playground` (after `npx playwright install --with-deps chromium`), then lychee over the `dist` directory (do not pass a shell-expanded `dist/**/*.html` glob; with globstar off it silently skips root and nested pages).
- `lychee.toml` — link checker config with exclusions for sites that block automated requests (403s).

## Content structure

- `src/content/pages/` — `about.mdx`, `history.mdx`, `faq.md`, `get-started.md`, `schema.md`, `playground.md`, `privacy.md`, `terms.md`, `resources.md`, `supporters.md`, `who-uses-unitsml.md`, `bipm-evaluation.md`.
- `src/content/learn/` — `what-is-unitsml.md`, `who-is-it-for.md`, `how-it-works.mdx`, `incorporating-unitsml.md`, `guide.md`.
- `src/content/software/` — `unitsdb-ruby.md`, `unitsdb.md`, `unitsml-ruby.md`.
- `src/content/adopters/` — `ocx.md`, `iec-cdd.md`.
- `src/content/blog/` — blog posts with frontmatter `title`, `date`, `authors` (list), `description`, optional `slug`. Blog slugs are filename-derived with dots normalized to hyphens (or the explicit `slug`); legacy `-10`/`-20` slugs redirect via `src/pages/blog/*.astro`.
- `public/` — favicons, logos, `ref-docs/` (PDFs), `robots.txt`, `site.webmanifest`.

## Notes

- Never hardcode UnitsDB counts (445 units / 202 quantities / 93 dimensions / 33 prefixes / 5 scales / 8 unit systems / 786 total for v2.2.8); derive from `stats.json` / tokens.
- The unitsml-ruby public API is `Unitsml.parse("unitsml(...)")` returning a `Formula` with `to_mathml`/`to_latex`/`to_unicode`/`to_xml`; the gem is `unitsml` (UnitsDB data queries use the `unitsdb` gem).
- `TODO.improve/` holds the UX improvement tracks rewritten for the Astro site.
