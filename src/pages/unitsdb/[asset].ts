import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';

// Serves the generated UnitsDB JSON and JSON-LD files at /unitsdb/<name>.
// The single source of truth is src/data/unitsdb/, populated by
// `npm run generate:unitsdb` (see scripts/generate-unitsdb.ts).
const DATA_DIR = resolve('src/data/unitsdb');
const ASSET_RE = /^[a-z0-9._-]+\.(json|jsonld)$/i;

export const getStaticPaths: GetStaticPaths = () =>
  readdirSync(DATA_DIR)
    .filter((name) => ASSET_RE.test(name))
    .sort()
    .map((name) => ({ params: { asset: name } }));

export const GET: APIRoute = ({ params }) => {
  const asset = String(params.asset ?? '');
  if (!ASSET_RE.test(asset)) {
    return new Response('Not found', { status: 404 });
  }
  const body = readFileSync(resolve(DATA_DIR, asset), 'utf-8');
  return new Response(body, {
    headers: {
      'Content-Type': asset.endsWith('.jsonld')
        ? 'application/ld+json; charset=utf-8'
        : 'application/json; charset=utf-8',
    },
  });
};
