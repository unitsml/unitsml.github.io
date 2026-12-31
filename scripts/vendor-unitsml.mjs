// Vendors the resolved browser graph of one published `unitsml` npm release
// into public/vendor/unitsml/ so the playground page can import it through
// an import map (unitsml/unitsml.github.io#39).
//
// Adapted from unitsml-ts scripts/smoke-browser.mjs: installs the pinned
// release into a scratch project, resolves every bare specifier the module
// graph reaches with the "browser" export condition, crawls the graph
// (refusing node:* imports), copies the packages it touches, and writes
// importmap.json plus manifest.json (the version and the import map's
// sha256, which the page displays).
//
// Usage: node scripts/vendor-unitsml.mjs [--version <x.y.z>] [--out <dir>]
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PINNED_VERSION = "0.1.16";
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const version = arg("version", PINNED_VERSION);
const out = resolve(arg("out", join(ROOT, "public", "vendor", "unitsml")));
const npm = (args, cwd) =>
  execFileSync("npm", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

const project = mkdtempSync(join(tmpdir(), "unitsml-vendor-"));
writeFileSync(
  join(project, "package.json"),
  JSON.stringify({
    name: "unitsml-site-vendor",
    private: true,
    type: "module",
    dependencies: { unitsml: version },
  }, null, 2),
);
npm(["install", "--no-audit", "--no-fund"], project);
const installed = JSON.parse(readFileSync(join(project, "node_modules", "unitsml", "package.json"), "utf8")).version;
if (installed !== version) throw new Error(`installed unitsml ${installed}, wanted ${version}`);

// The module the page imports through the import map.
writeFileSync(
  join(project, "entry.mjs"),
  [
    'export * from "unitsml";',
    'export { toXml } from "unitsml/render";',
    'export { toMathmlString } from "unitsml/mathml";',
    "",
  ].join("\n"),
);

const projectReal = realpathSync(project);
const toHttp = (fileUrl) =>
  "/" + relative(projectReal, realpathSync(fileURLToPath(fileUrl))).split(sep).join("/");
const parentUrl = (httpPath) => pathToFileURL(join(projectReal, httpPath)).href;
const resolveBatch = (requests) =>
  JSON.parse(
    execFileSync(process.execPath, [
      "--conditions=browser",
      "--input-type=module",
      "-e",
      'const requests = JSON.parse(process.argv[1]); console.log(JSON.stringify(requests.map(({ spec, parent }) => { try { return import.meta.resolve(spec, parent); } catch { return null; } })));',
      "--",
      JSON.stringify(requests),
    ], { cwd: project, encoding: "utf8" }),
  );
const resolvePackageImports = (requests) => {
  const byDir = new Map();
  requests.forEach(({ spec, parent }, i) => {
    const dir = dirname(fileURLToPath(parent));
    (byDir.get(dir) ?? byDir.set(dir, []).get(dir)).push({ spec, i });
  });
  const out = new Array(requests.length).fill(null);
  const probes = new Map();
  for (const [dir, group] of byDir) {
    const probe = probes.get(dir) ?? join(dir, `__vendor-resolve-${probes.size}.mjs`);
    probes.set(dir, probe);
    writeFileSync(
      probe,
      `console.log(JSON.stringify(${JSON.stringify(group.map((g) => g.spec))}.map((spec) => { try { return import.meta.resolve(spec); } catch { return null; } })));\n`,
    );
    const urls = JSON.parse(
      execFileSync(process.execPath, ["--conditions=browser", probe], { cwd: project, encoding: "utf8" })
        .trim().split("\n").pop(),
    );
    group.forEach(({ i }, j) => { out[i] = urls[j]; });
  }
  for (const probe of probes.values()) rmSync(probe);
  return out;
};

const imports = {};
const unresolved = [];
const conflicts = [];
const offenders = [];
const graph = new Set();
const awaiting = new Map();
const IMPORT = /(?:^|[;\s])(?:import|export)\s*(?:[^"'`;]*?\sfrom\s*)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/gm;
const crawl = (httpPath) => {
  if (graph.has(httpPath)) return;
  graph.add(httpPath);
  const file = join(projectReal, httpPath);
  if (extname(file) !== ".js" && extname(file) !== ".mjs") return;
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(IMPORT)) {
    const spec = m[1] ?? m[2];
    if (spec.startsWith("node:") || /^(fs|path|url|crypto|os|child_process)$/.test(spec)) {
      offenders.push(`${httpPath} -> ${spec}`);
    } else if (spec.startsWith(".")) crawl(new URL(spec, `http://x${httpPath}`).pathname);
    else if (imports[spec] !== undefined) crawl(imports[spec]);
    else if (!awaiting.has(spec)) awaiting.set(spec, httpPath);
  }
};
for (let frontier = ["/entry.mjs"]; frontier.length > 0; ) {
  for (const entry of frontier) crawl(entry);
  frontier = [];
  const requests = [...awaiting].map(([spec, importer]) => ({ spec, parent: parentUrl(importer) }));
  awaiting.clear();
  const internalIdx = [];
  const externalIdx = [];
  requests.forEach(({ spec }, i) => (spec.startsWith("#") ? internalIdx : externalIdx).push(i));
  const resolved = new Array(requests.length);
  if (externalIdx.length) {
    resolveBatch(externalIdx.map((i) => requests[i])).forEach((url, j) => { resolved[externalIdx[j]] = url; });
  }
  if (internalIdx.length) {
    resolvePackageImports(internalIdx.map((i) => requests[i])).forEach((url, j) => { resolved[internalIdx[j]] = url; });
  }
  requests.forEach(({ spec }, i) => {
    const url = resolved[i];
    if (url === null) return unresolved.push(`${spec} (from ${requests[i].parent})`);
    const http = toHttp(url);
    if (imports[spec] === undefined) {
      imports[spec] = http;
      frontier.push(http);
    } else if (imports[spec] !== http) {
      conflicts.push(`${spec}: ${imports[spec]} and ${http}`);
    }
  });
}
if (unresolved.length) throw new Error(`unresolved specifiers: ${unresolved.join("; ")}`);
if (conflicts.length) throw new Error(`specifiers with several targets: ${conflicts.join("; ")}`);
if (offenders.length) throw new Error(`node-only imports in the browser graph: ${offenders.join("; ")}`);

// Copy the packages the graph touches, minus build noise: source maps and
// type declarations are not fetched in the browser.
const packages = new Map();
for (const http of graph) {
  const match = http.match(/^\/node_modules\/(@[^/]+\/[^/]+|[^/]+)\//);
  if (match) packages.set(match[1], match[1]);
}
const prefixes = [...packages.values()].map((name) => `/vendor/unitsml/node_modules/${name}`);
for (const [spec, target] of Object.entries(imports)) {
  imports[spec] = `/vendor/unitsml${target}`;
}
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "node_modules"), { recursive: true });
const summary = { unitsml: version, packages: {}, graph: graph.size };
for (const name of packages.values()) {
  const from = join(project, "node_modules", name);
  const to = join(out, "node_modules", name);
  cpSync(from, to, {
    recursive: true,
    filter: (src) => !/\.(map|d\.ts)$/.test(src) && !/\/node_modules(\/|$)/.test(src.slice(from.length)),
  });
  summary.packages[name] = JSON.parse(readFileSync(join(from, "package.json"), "utf8")).version;
}
const importmapText = `${JSON.stringify({ imports }, null, 2)}\n`;
writeFileSync(join(out, "importmap.json"), importmapText);
const sha256 = createHash("sha256").update(importmapText).digest("hex");
writeFileSync(
  join(out, "manifest.json"),
  `${JSON.stringify({ ...summary, importmapSha256: sha256, prefixes }, null, 2)}\n`,
);
rmSync(project, { recursive: true, force: true });
console.log(
  `vendored unitsml ${version}: ${graph.size} modules, ${packages.size} packages, ` +
    `importmap sha256 ${sha256.slice(0, 16)}… → ${out}`,
);
