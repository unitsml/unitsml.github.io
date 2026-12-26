// Emit the NewsML-G2 feed tree (index NewsMessage + one full NewsItem and
// source rendition per post) from this site's blog. Runs after `astro build`
// so the output lands inside dist/. The XML is produced by the newsmlg2
// codec; nothing here builds markup by hand.
import { readFileSync } from "node:fs";
import { load as yamlLoad } from "js-yaml";
import { marked } from "marked";
import { emitNewsml, loadMarkdownPosts, validateOutput } from "newsmlg2";
import { substituteStats } from "./remark-unitsdb-stats.mjs";

const cfg = yamlLoad(readFileSync("spoke.yaml", "utf8"));

const spoke = {
  id: cfg.id,
  name: cfg.name,
  base: cfg.base,
  guidPrefix: cfg.guidPrefix,
  postsPath: cfg.postsPath,
};

// Blog post URLs come from the Astro content-collection id, which is the
// filename stem with runs of characters outside [a-z0-9-] collapsed to a
// hyphen (so `unitsdb-1.0.md` -> `unitsdb-1-0`), unless the frontmatter sets
// an explicit `slug`. That differs from the `<date>-<slug>` canonical the
// emitter derives on its own, so each post carries its real canonical URL
// (see generateBlogId in src/content.config.mjs).
const explicitSlug = (post) => {
  const raw = readFileSync(
    `${cfg.contentDir}/${post.date}-${post.slug}.${post.format}`,
    "utf8",
  );
  const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!block) return undefined;
  const data = yamlLoad(block[1]) ?? {};
  return typeof data.slug === "string" && data.slug.length > 0
    ? data.slug
    : undefined;
};

const blogId = (post) =>
  explicitSlug(post) ??
  `${post.date}-${post.slug}`
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const posts = loadMarkdownPosts({ contentDir: cfg.contentDir }).map((post) => ({
  ...post,
  canonical: `${cfg.base}/${cfg.postsPath}/${blogId(post)}/`,
}));

const n = emitNewsml({
  spoke,
  posts,
  outDir: cfg.outDir,
  // The raw markdown carries @@unitsdb.<key>@@ stat tokens; substitute them
  // the same way the site build does so the feed body is self-contained.
  renderBody: (md) => marked.parse(substituteStats(md), { async: false }),
});
const errors = validateOutput(cfg.outDir, { guidPrefix: cfg.guidPrefix });
if (errors.length) {
  for (const e of errors) console.error(`newsml: ${e}`);
  process.exit(1);
}
console.log(`newsml: ${n} item(s) -> ${cfg.outDir}`);
