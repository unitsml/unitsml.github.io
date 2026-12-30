---
title: unitsdb-py
description: Python library for accessing UnitsDB content (PyPI unitsdb)
---

# unitsdb-py

<div class="page-links">
  <a href="https://github.com/unitsml/unitsdb-py" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
    <span>View on GitHub</span>
  </a>
  <a href="https://pypi.org/project/unitsdb/" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
    <span>View on PyPI</span>
  </a>
</div>

A Python library for accessing UnitsDB content. The wheel embeds a source-pinned UnitsDB dataset and its lookup tables, projected from a UnitsDB release. `unitsdb.manifest()` exposes the release pin, asset SHA-256 seals, and collection and lookup inventories.

## Installation

```bash
pip install unitsdb
```

## Usage

Use `unitsdb.records(unitsdb.Collection.UNITS)` to enumerate records and `unitsdb.find(unitsdb.Lookup.UNIT_SYMBOL, "m")` to look up a unit. Records keep conversion factors and other decimal strings as supplied by the source. Unknown keys return `None`.

```python
import unitsdb

metre = unitsdb.find(unitsdb.Lookup.UNIT_SYMBOL, "m")
units = unitsdb.records(unitsdb.Collection.UNITS)

systems = unitsdb.records(unitsdb.Collection.UNIT_SYSTEMS)
si_base = unitsdb.find(unitsdb.Lookup.UNIT_SYSTEM_SHORT, "si-base")
assert unitsdb.find(unitsdb.Lookup.UNIT_SYSTEM_ID, "us:si-base") == si_base
```

### Collections

`unitsdb.Collection` enumerates `UNITS`, `PREFIXES`, `DIMENSIONS`, `QUANTITIES`, `UNIT_SYSTEMS`, `CURRENCIES` and `SCALES`. The `unit_systems` collection is projected from `unit_systems.yaml`.

### Lookups

`unitsdb.Lookup` names the exact lookup tables: `UNIT_SYMBOL`, `UNIT_ID`, `UNIT_URI`, `PREFIX_SYMBOL`, `PREFIX_ID`, `DIMENSION_ID`, `QUANTITY_ID`, `UNIT_SYSTEM_ID`, `UNIT_SYSTEM_SHORT`, `CURRENCY_CODE`, `CURRENCY_NUMERIC`, `SCALE_ID` and `RECORD_ID`.

`find` returns a detached copy of the sealed record, never the internal cached mapping. Currency alpha codes ignore ASCII case, and numeric codes use their three-digit strings. `names_for(record, lang="en")` and `primary_name(record, lang="en")` read the record's localized names.

## Dataset provenance and checksums

`unitsdb.provenance()` returns the provenance block and `unitsdb.manifest()` returns the manifest; `unitsdb.dataset_bytes()` returns the canonical projection bytes. The provenance records the UnitsDB release, per-file and per-schema digests, and the generator digest. The generator reads the YAML from the given revision without touching the working tree, is deterministic, and refuses missing schema-required fields; a provenance check runs in CI.

## Related packages

- [unitsml-py](/software/unitsml-py) — the Python runtime whose terms resolve against UnitsDB data.
- [unitsdb-ts](/software/unitsdb-ts) and [unitsdb-rs](/software/unitsdb-rs) — the TypeScript and Rust data packages.
- [UnitsDB](https://www.unitsdb.org/) — browse the complete database.
