/**
 * Remark plugin: substitutes UnitsDB stat tokens in Markdown/MDX content with
 * values from the generated data (src/data/unitsdb/stats.json).
 *
 * Tokens have the form `@@unitsdb.<key>@@` (e.g. `@@unitsdb.total@@`), where
 * `<key>` is a key of the generated `stats` object. This keeps content prose
 * derived from the pinned UnitsDB release instead of hardcoding counts.
 */
import { readFileSync } from 'node:fs';

const statsPath = new URL('../src/data/unitsdb/stats.json', import.meta.url);
const { stats } = JSON.parse(readFileSync(statsPath, 'utf-8'));

const TOKEN_RE = /@@unitsdb\.([a-z_]+)@@/g;

/** Replace every known `@@unitsdb.<key>@@` token in a string with its stat. */
export function substituteStats(text) {
  return text.replace(TOKEN_RE, (match, key) =>
    Object.prototype.hasOwnProperty.call(stats, key) ? String(stats[key]) : match,
  );
}

function substituteText(node) {
  if (
    (node.type === 'text' || node.type === 'html') &&
    typeof node.value === 'string' &&
    node.value.includes('@@unitsdb.')
  ) {
    node.value = substituteStats(node.value);
  }
  if (Array.isArray(node.children)) {
    node.children.forEach(substituteText);
  }
}

export default function remarkUnitsdbStats() {
  return (tree) => substituteText(tree);
}
