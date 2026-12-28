// Playwright smoke for the playground page (unitsml/unitsml.github.io#39):
// serves dist/ on 127.0.0.1 and drives /playground/ in headless Chromium.
// The import map is inlined into <head> and the vendored graph is fetched
// at runtime, so a broken map — a missing module, a stale pin, a module
// script ahead of the map — can only be caught by a real browser loading
// the page. Every output is asserted as text.
//
// Usage: node scripts/playground-smoke.mjs [--site-dir dist] [--browser chromium]
//   BROWSER env may name the browser instead (--browser).
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const siteDir = resolve(arg("site-dir", join(ROOT, "dist")));
const page = `playground/index.html`;
if (!existsSync(join(siteDir, page))) {
  console.error(`no built playground at ${join(siteDir, page)} — run npm run build first`);
  process.exit(2);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};
const notFound = new Set();
const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = join(siteDir, pathname);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(siteDir) || !existsSync(file) || statSync(file).isDirectory()) {
    notFound.add(pathname);
    return res.writeHead(404).end("not found");
  }
  res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" })
    .end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
try {
  const tab = await browser.newPage();
  const errors = [];
  const failed = [];
  tab.on("pageerror", (e) => errors.push(`${e.name}: ${e.message}`));
  tab.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  tab.on("requestfailed", (r) => failed.push(`${r.url()} ${r.failure()?.errorText ?? ""}`));
  tab.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.url()} ${r.status()}`); });

  const expectText = async (id, expected) => {
    const actual = (await tab.locator(`#${id}`).textContent()) ?? "";
    if (!actual.includes(expected)) {
      throw new Error(`#${id}: expected ${JSON.stringify(expected)} in ${JSON.stringify(actual)}`);
    }
  };
  const settled = (id, needle) =>
    tab.waitForFunction(
      ([elementId, text]) => (document.getElementById(elementId)?.textContent ?? "").includes(text),
      [id, needle],
      { timeout: 60_000 },
    );

  await tab.goto(`${origin}/playground/`, { waitUntil: "load" });
  // The page renders its defaults on load.
  await settled("out-asciimath", "kg*m/s^-2");
  await expectText("out-mathml", "<math");
  await expectText("out-latex", "\\cdot");
  await expectText("out-unicode", "kg·m/s^-2");
  await expectText("out-xml", "<Unit");
  await expectText("out-convert", "250/9 m/s");
  await expectText("playground-meta", "unitsml ");

  // A typed expression renders through every format.
  await tab.fill("#unit-input", "unitsml(degK)");
  await tab.click("#parse-btn");
  await settled("out-mathml", "°K");
  await expectText("out-asciimath", "degK");

  // A cross-dimension conversion through an equivalence.
  await tab.fill("#convert-value", "500");
  await tab.fill("#convert-from", "nm");
  await tab.fill("#convert-to", "THz");
  await tab.selectOption("#convert-equivalence", "spectral");
  await settled("out-convert", "149896229/250000 THz");

  // A refused expression is reported as text, never as markup.
  await tab.fill("#unit-input", "not_a_unit!!");
  await tab.click("#parse-btn");
  await tab.waitForFunction(() => document.getElementById("playground-error")?.hidden === false, null, { timeout: 60_000 });
  const errorText = (await tab.locator("#playground-error").textContent()) ?? "";
  if (!/ParseError/.test(errorText)) throw new Error(`no error text: ${JSON.stringify(errorText)}`);
  if ((await tab.locator("#playground-error *").count()) !== 0) throw new Error("error rendered as markup");

  // The import map precedes every module script in <head>.
  const ordering = await tab.evaluate(() => {
    const nodes = [...document.head.children];
    const map = nodes.findIndex((n) => n.tagName === "SCRIPT" && n.type === "importmap");
    const module = nodes.findIndex((n) => n.tagName === "SCRIPT" && n.type === "module");
    return { map, module };
  });
  if (ordering.map === -1) throw new Error("no import map in <head>");
  if (ordering.module !== -1 && ordering.module < ordering.map) {
    throw new Error(`a module script precedes the import map: ${JSON.stringify(ordering)}`);
  }

  if (failed.length) throw new Error(`failed requests: ${failed.join("; ")}`);
  if (notFound.size) throw new Error(`404s: ${[...notFound].join(", ")}`);
  if (errors.length) throw new Error(`page errors: ${errors.join("; ")}`);
  const vendored = await tab.evaluate(() => performance.getEntriesByType("resource").filter((e) => e.name.includes("/vendor/unitsml/")).length);
  console.log(`playground smoke: ok (${vendored} vendored resources loaded, import map first in <head>)`);
} finally {
  await browser.close();
  server.close();
}
