#!/usr/bin/env node
/**
 * Search smoke check for the built site.
 *
 * Verifies that the search page loads the Pagefind UI assets, that the assets
 * and index exist in dist/pagefind, that the index contains pages, and that
 * pages are scoped with data-pagefind-body / ignored where appropriate.
 *
 * Usage: node scripts/check-search.mjs [distDir]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DIST = resolve(process.argv[2] ?? 'dist');
const errors = [];

function expect(condition, message) {
  if (!condition) errors.push(message);
}

const searchHtmlPath = join(DIST, 'search', 'index.html');
expect(existsSync(searchHtmlPath), 'dist/search/index.html is missing');
if (existsSync(searchHtmlPath)) {
  const html = readFileSync(searchHtmlPath, 'utf-8');
  for (const asset of ['/pagefind/pagefind-ui.js', '/pagefind/pagefind-ui.css']) {
    expect(html.includes(asset), `search page does not load ${asset}`);
    const file = join(DIST, asset.slice(1));
    expect(
      existsSync(file) && statSync(file).size > 0,
      `${asset} is missing or empty in dist`,
    );
  }
  expect(
    html.includes('data-pagefind-ignore'),
    'search page should be excluded from Pagefind indexing (data-pagefind-ignore)',
  );
}

const entryPath = join(DIST, 'pagefind', 'pagefind-entry.json');
expect(existsSync(entryPath), 'dist/pagefind/pagefind-entry.json is missing');
let pageCount = 0;
if (existsSync(entryPath)) {
  const entry = JSON.parse(readFileSync(entryPath, 'utf-8'));
  const en = entry.languages?.en;
  expect(Boolean(en), 'pagefind-entry.json has no en language entry');
  pageCount = en?.page_count ?? 0;
  expect(pageCount > 0, 'Pagefind indexed zero pages');
  const fragmentDir = join(DIST, 'pagefind', 'fragment');
  const fragmentCount = existsSync(fragmentDir) ? readdirSync(fragmentDir).length : 0;
  expect(
    fragmentCount > 0,
    'dist/pagefind/fragment is missing or contains no indexed fragments',
  );
}

const learnHtmlPath = join(DIST, 'learn', 'guide', 'index.html');
if (existsSync(learnHtmlPath)) {
  expect(
    readFileSync(learnHtmlPath, 'utf-8').includes('data-pagefind-body'),
    'learn guide page lacks data-pagefind-body',
  );
}

// Redirect-only pages (e.g. /unitsdb/units/...) must not be indexed.
const redirectHtmlPath = join(DIST, 'unitsdb', 'units', 'index.html');
if (existsSync(redirectHtmlPath)) {
  expect(
    !readFileSync(redirectHtmlPath, 'utf-8').includes('data-pagefind-body'),
    'unitsdb redirect page should not carry data-pagefind-body',
  );
}

if (errors.length > 0) {
  console.error('Search smoke check failed:');
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

console.log(`Search smoke check passed (${pageCount} pages indexed, UI assets present).`);
