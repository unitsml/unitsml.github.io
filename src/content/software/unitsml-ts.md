---
title: unitsml-ts
description: TypeScript runtime for UnitsML — parse, convert and render unit expressions with the npm unitsml package
---

# unitsml-ts

<div class="page-links">
  <a href="https://github.com/unitsml/unitsml-ts" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
    <span>View on GitHub</span>
  </a>
</div>

TypeScript runtime for UnitsML — the native port of [unitsml-ruby](/software/unitsml-ruby), built on the `asciiunits` PARG runtime. It parses unit expressions, converts quantities exactly, renders UnitsML XML, MathML, LaTeX, AsciiMath, Unicode and HTML, and ships the `unitsml` command line and the `unitsml-mcp` MCP server. It replaces the retired `@unitsml/unitsml` package.

## Installation

```bash
npm install unitsml
```

The package is an ES module and runs on Node, in browsers and on edge runtimes such as Cloudflare Workers.

## Usage

```ts
import { parse, toXml } from "unitsml";

// Parse a UnitsML expression into a Formula
const formula = await parse("unitsml(m/s^2)");

formula.normText;      // "m/s^2"
formula.toLatex();     // LaTeX
formula.toAsciimath();
formula.toUnicode();
formula.toHtml();
await toXml(formula);  // UnitsML XML, with MathML through the mml stack
```

The MathML render is asynchronous because it serializes through the `@plurimath/mml` stack:

```ts
import { parse } from "unitsml";
import { toMathmlString } from "unitsml/mathml";

await toMathmlString(await parse("unitsml(mm*s^((-2)))"));
```

## Conversions

`Quantity.convertTo` converts a quantity into another unit of the same dimension in exact `BigInt`-backed rational arithmetic. Temperature offsets apply only on a lone power-1 unit, and differences convert without addends.

```ts
import { Quantity } from "unitsml";

const t = await Quantity.parse("20", "degC");
(await t.convertTo("degF")).value.toDecimalString();  // "68"

const speed = await Quantity.parse(100, "km/h");
(await speed.convertTo("m/s")).value.toString();      // "250/9"
```

### Equivalency conversions

`convertTo` also converts across dimensions when `equivalence` names the physical relation, computed on the exact 2019 SI defining constants in rational arithmetic:

| `equivalence` | Relation |
|---------------|----------|
| `spectral` | wavelength, frequency, photon energy and wavenumber |
| `mass_energy` | mass and energy, through E = mc² |
| `temperature_energy` | thermodynamic temperature and energy, through E = k_B·T |

```ts
const photon = await Quantity.parse(500, "nm");
(await photon.convertTo("THz", { equivalence: "spectral" })).value.toString();
// "149896229/250000"

(await (await Quantity.parse(1, "kg")).convertTo("J", { equivalence: "mass_energy" })).value.toString();
// "89875517873681764"
```

### Logarithmic levels

Units carrying `logarithmic_conversion` in UnitsDB (decibel, dBm, neper, …) define a level `L = coefficient · log_base(x / x0)` of a linear value `x`. `convertTo` crosses between the level and its reference dimension in exact arithmetic:

```ts
(await (await Quantity.parse(30, "dBm")).convertTo("W")).value.toString();  // "1"
(await (await Quantity.parse(1, "W")).convertTo("dBm")).value.toString();   // "30"
```

A power or logarithm with no exact rational value raises `InexactPowerError`.

### UCUM codes

`toUcum` and `fromUcum` encode a parsed formula as a UCUM code, and decode a UCUM code back into a formula, through the `ucum` identifiers on the UnitsDB units and prefixes:

```ts
import { parse, toUcum, fromUcum } from "unitsml";

toUcum(await parse("kg*m/s^2"));       // "kg.m.s-2"
toUcum(await parse("degC"));           // "Cel"
(await fromUcum("kg.m.s-2")).normText; // "kg*m*s^-2"
```

Roots, fractional powers, dimensions and units without a UCUM code raise `UcumError`.

### Caller conversion definitions

`ConversionDefinition` executes a UnitsML `Float64ConversionFrom` document, and `withRegister` supplies factors and offsets for units that UnitsDB cannot convert:

```ts
import { ConversionDefinition } from "unitsml";

ConversionDefinition.fromXml(
  '<Float64ConversionFrom xml:id="d" initialUnit="#NISTu5" finalAddend="273.15"/>',
).forward("0").toDecimalString();  // "273.15"
```

```ts
import { Parser, Quantity, withRegister } from "unitsml";

const cwt = await Quantity.parse(2, "cwt (US)");
const kg = await new Parser("kg").parse();
withRegister([{ unit: "NISTu230", factor: "50", dimensions: { Mass: "1" } }],
  () => cwt.convertToFormula(kg).value.toString());  // "100"
```

The register validates entries before applying them (exact decimal or rational strings, positive factors, matching dimensions) and applies them only while its synchronous callback runs.

## Localization

The `unitsml/localization` entry adapts parsed units and formulas to the `unitsdb-locale` model, using UnitsDB identities only, and renders localized display names and expressions from the bundled conformance corpus:

```ts
import { parse } from "unitsml";
import { displayName, format } from "unitsml/localization";

displayName(await parse("m"), "de");  // "Meter"

const formula = await parse("m");
const unit = formula.extractUnits(formula.value)[0];
format(unit, "5", "other", "de");     // "5 Meter"
```

The entry also exports `formatExpression` for localized composed expressions (`formatExpression(await parse("m/s"), "10", "de")` gives `"10 Meter pro Sekunde"`). It loads the corpus from the installed `unitsdb-locale` package, so it runs in Node.

## Runtimes without a filesystem

`parse()` runs in browsers and on Cloudflare Workers. On Workers, the bare `unitsml` specifier resolves to the `unitsml/edge` entry whenever the `workerd` or `worker` condition is active, binding the AsciiUnits engine wasm as a module. Importing `unitsml/edge` selects that entry explicitly.

## Companion packages

The TypeScript runtime is published as a small set of packages:

| Package | Role |
|---------|------|
| `unitsml` | Parse, convert, render, UCUM, equivalency, localization, CLI and MCP server |
| [`unitsdb`](/software/unitsdb-ts) | Typed access to the UnitsDB dataset and its lookup tables |
| `asciiunits` | Parser for UnitsML AsciiUnits expressions on Node, browsers and Workers |

```ts
import { parseModel } from "asciiunits";

parseModel("mm*s^-2");  // typed AsciiUnits document model
```

## CLI and MCP server

The `unitsml` package installs two executables:

- `unitsml` — `parse`, `convert` and `lookup` commands, mirroring the Ruby CLI.
- `unitsml-mcp` — a Model Context Protocol server over stdio exposing parsing, rendering, conversion, lookup and UCUM tools.

```bash
npx --package unitsml unitsml --help
npx -y --package unitsml unitsml-mcp
```

See [CLI, MCP, and feature coverage](/software/tools-and-capabilities) for commands, MCP client configuration and the cross-runtime capability matrix.

## Features

<div class="ruby-features">
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
    </div>
    <h4>Parsing and rendering</h4>
    <p>Parse AsciiUnits expressions and render UnitsML XML, MathML, LaTeX, AsciiMath, Unicode and HTML.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    </div>
    <h4>Exact conversion</h4>
    <p>Rational arithmetic throughout, with affine temperature offsets, equivalency relations and logarithmic level units.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
    </div>
    <h4>Everywhere JavaScript runs</h4>
    <p>Node, browsers and edge runtimes, with a TypeScript API that follows unitsml-ruby.</p>
  </div>
</div>
