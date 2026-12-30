---
title: unitsdb-rs
description: Rust library for accessing UnitsDB content (crate unitsdb-rs)
---

# unitsdb-rs

<div class="page-links">
  <a href="https://github.com/unitsml/unitsdb-rs" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
    <span>View on GitHub</span>
  </a>
</div>

A Rust library for accessing UnitsDB content. The crate embeds a source-pinned UnitsDB dataset (projected by [unitsdb-ts](/software/unitsdb-ts) from a unitsdb release) and the lookup results from its TypeScript producer. `data/manifest.json` records the producer revision, SHA-256 seals, collection sizes, and lookup inventory.

## Installation

```bash
cargo add unitsdb-rs
```

The dataset is compiled into the crate; no runtime network lookup is needed. [unitsml-rs](/software/unitsml-rs) depends on `unitsdb-rs` for its register.

## Usage

Use `unitsdb_rs::records(Collection::Units)` to enumerate records, and `unitsdb_rs::find(Lookup::UnitSymbol, "m")` to look up a unit:

```rust
use unitsdb_rs::{find, records, Collection, Lookup};

let metre = find(Lookup::UnitSymbol, "m");
let systems = records(Collection::UnitSystems);
```

The bundled collections are `Units`, `Prefixes`, `Dimensions`, `Quantities`, `UnitSystems`, `Currencies` and `Scales`. Records are `serde_json::Value` entries and keep conversion factors and other decimal strings as supplied by the source: level units carry their `logarithmic_conversion`, units carry `canonical_conversion` root units and `iec-62720` and `ucum` identifiers, and prefixes carry `ucum` identifiers. Unknown keys return `None`.

`names_for(record, lang)` and `primary_name(record, lang)` read a record's localized names, and `provenance()` exposes the dataset manifest.

### Lookups

`Lookup` names the lookup table families: `UnitSymbol` (`symbols[].id`), `UnitId` (`identifiers[].id`), `UnitUri` (`references[].uri`), `PrefixSymbol` (`symbols[].ascii`), `PrefixId`, `DimensionId`, `QuantityId`, `CurrencyCode`, `CurrencyNumeric`, `ScaleId`, and `RecordId` (identifiers across units, prefixes, dimensions, quantities, unit systems and currencies).

The lookup index keeps the first record that supplies a key, in dataset order. Historic unit realizations follow the unit in force, so the current unit keeps its symbol. Currency alpha codes ignore ASCII case, and numeric codes use their three-digit strings.

## Refreshing the bundled dataset

`data/unitsdb.json` is the unitsdb-ts producer dataset copied byte-for-byte. `data/lookup-index.json` and `data/manifest.json` are derived from it by `scripts/refresh-data.py` (Python 3 standard library only). The output is deterministic, with no timestamps. The tests assert the manifest counts and SHA-256 seals match the bundled files and pin the release provenance.

## Related packages

- [unitsml-rs](/software/unitsml-rs) — the Rust runtime built on `unitsdb-rs`.
- [unitsdb-ruby](/software/unitsdb-ruby), [unitsdb-ts](/software/unitsdb-ts) and [unitsdb-py](/software/unitsdb-py) — the other language packages.
- [UnitsDB](https://www.unitsdb.org/) — browse the complete database.
