#!/usr/bin/env node
/**
 * Internal link checker for the built site.
 *
 * Crawls every HTML file under dist/ and verifies that every internal
 * href/src resolves to a real file in dist. This catches broken internal
 * links in rendered HTML (including pages emitted from Vue islands) that a
 * shell-expanded glob passed to lychee can silently skip.
 *
 * Usage: node scripts/check-internal-links.mjs [distDir]
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const DIST = resolve(process.argv[2] ?? 'dist');

function walkHtml(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

// Keep opening tags (so <script src> is still checked) but drop script/style
// bodies so inline JS/CSS cannot produce false positives.
function stripEmbeddedBodies(html) {
  return html
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script\b[^>]*>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style\b[^>]*>)/gi, '$1$2');
}

const ATTR_RE = /\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

function resolveInternal(raw, fromFile) {
  let value = raw.trim();
  if (!value || value.startsWith('#') || value.startsWith('//')) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null; // http:, mailto:, data:, ...
  value = value.split('#')[0].split('?')[0];
  if (!value) return null;
  try {
    value = decodeURIComponent(value);
  } catch {
    // keep the raw value if it is not valid percent-encoding
  }
  if (value.startsWith('/')) return join(DIST, value.slice(1));
  return resolve(fromFile, '..', value);
}

function targetExists(target) {
  const trimmed = target.replace(/\/+$/, '');
  const candidates = target.endsWith('/')
    ? [join(trimmed, 'index.html')]
    : [target];
  if (!target.endsWith('/') && !extname(target)) {
    candidates.push(`${target}.html`, join(target, 'index.html'));
  }
  for (const candidate of candidates) {
    try {
      if (statSync(candidate).isFile()) return true;
    } catch {
      // try next candidate
    }
  }
  return false;
}

if (!statSync(DIST).isDirectory()) {
  console.error(`Dist directory not found: ${DIST}`);
  process.exit(1);
}

const files = walkHtml(DIST);
if (files.length === 0) {
  console.error(`No HTML files found under ${DIST}`);
  process.exit(1);
}

const broken = [];
let checked = 0;
for (const file of files) {
  const html = stripEmbeddedBodies(readFileSync(file, 'utf-8'));
  for (const match of html.matchAll(ATTR_RE)) {
    const raw = match[1] ?? match[2] ?? '';
    const target = resolveInternal(raw, file);
    if (!target) continue;
    checked += 1;
    if (!targetExists(target)) {
      broken.push({
        page: relative(DIST, file),
        href: raw,
        resolved: relative(DIST, target),
      });
    }
  }
}

if (broken.length > 0) {
  console.error(`Broken internal links (${broken.length}):`);
  for (const item of broken) {
    console.error(`  ${item.page}: ${item.href} -> missing ${item.resolved}`);
  }
  process.exit(1);
}

console.log(`Checked ${checked} internal links across ${files.length} HTML files: all resolve.`);
