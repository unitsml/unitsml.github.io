---
title: unitsdb-ts
description: TypeScript library for accessing UnitsDB content (npm unitsdb)
---

# unitsdb-ts

<div class="page-links">
  <a href="https://github.com/unitsml/unitsdb-ts" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
    <span>View on GitHub</span>
  </a>
</div>

Typed access to the UnitsDB register in TypeScript — units, prefixes, dimensions, quantities, unit systems, currencies and scales — generated from [unitsml/unitsdb](https://github.com/unitsml/unitsdb) releases. It replaces the retired `@unitsml/unitsdb` package and is what the [unitsml-ts](/software/unitsml-ts) runtime uses for all UnitsDB resolution.

## Installation

```bash
npm install unitsdb
```

Importing `Unitsdb` loads the bundled dataset and builds its lookup indexes immediately; no separate data download or initialization call is needed. The package is an ES module and loads as-is on Node, browsers and Cloudflare Workers without import attributes.

## Usage

```ts
import { Unitsdb } from "unitsdb";

Unitsdb.findUnitBySymbolId("m");            // NISTu1 "metre"
Unitsdb.findUnitById("NISTu155");           // decibel
Unitsdb.findPrefixBySymbolName("k");        // kilo (base 10, power 3)
Unitsdb.findDimensionById("NISTd2");        // mass
Unitsdb.findDimensionByVector("::::::1:");  // mass exponent vector
Unitsdb.findQuantityById("q:frequency");    // resolves q: and NIST ids
Unitsdb.findCurrencyByCode("EUR");          // Euro
Unitsdb.findCurrencyByNumeric(978);         // Euro
Unitsdb.unitSystems;                        // bundled unit systems
Unitsdb.findUnitSystemById("SI_base");      // by identifier or short name
Unitsdb.unitSystemsFor(Unitsdb.findUnitBySymbolId("m")!);
```

Single-record finders return `undefined` when no record matches. Search and currency symbol lookups return arrays:

```ts
const matches = Unitsdb.search({ text: "Euro" });
const currencies = Unitsdb.search({ text: "Euro", type: "currencies" });
const euroSymbols = Unitsdb.findCurrenciesBySymbol("€");
```

Finders mirror the unitsml-ruby wrappers: units resolve through symbol ids, identifiers are first-wins, dimension components keep the record's own key order, and dimension vectors use the `DIMS_VECTOR` exponent order.

## Bundled dataset

The dataset is generated from the unitsdb YAML releases by `scripts/build-dataset.rb` and pinned to a specific UnitsDB release (the README records the current pin and schema version). Units carry the schema 2.3.0 fields `canonical_conversion` (exact factor and offset strings and root units), `root_units`, `scale_reference`, external `references`, and `logarithmic_conversion` for level units; the `scales` and `unit_systems` registries are bundled too.

The provenance is exposed at runtime through `Unitsdb.provenance`: data repository, commit, tag and schema version, per-file SHA-256 digests, the generator digest and loader versions. The tests pin the release tag, commit, per-file digests and collection counts so a generator change without regeneration fails.

## Features

<div class="ruby-features">
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
    </div>
    <h4>Bundled data</h4>
    <p>The dataset ships inside the package as both a module and JSON, so no data download or initialization call is required.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
    </div>
    <h4>Full lookup API</h4>
    <p>Find units, prefixes, dimensions, quantities, unit systems, currencies and scales by symbol, identifier or vector.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    </div>
    <h4>Pinned provenance</h4>
    <p>Release pin, per-file digests and collection counts are recorded in <code>Unitsdb.provenance</code> and asserted by the tests.</p>
  </div>
</div>

## Related packages

- [unitsml-ts](/software/unitsml-ts) — the unitsml runtime that consumes `unitsdb` for all unit resolution.
- [unitsdb-py](/software/unitsdb-py) and [unitsdb-rs](/software/unitsdb-rs) — the Python and Rust data packages.
- [UnitsDB](https://www.unitsdb.org/) — browse the complete database.
