---
title: unitsml-py
description: Python runtime for UnitsML — exact conversions, equivalency, logarithmic levels, UCUM codes and localized names with the PyPI unitsml package
---

# unitsml-py

<div class="page-links">
  <a href="https://github.com/unitsml/unitsml-py" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
    <span>View on GitHub</span>
  </a>
  <a href="https://pypi.org/project/unitsml/" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
    <span>View on PyPI</span>
  </a>
</div>

The Python runtime for UnitsML. The `unitsml` package on PyPI evaluates exact string magnitudes and unit operands through the pinned [unitsml-rs](/software/unitsml-rs) Rust runtime. It ships native PyO3 extensions (abi3) as platform wheels, so installing needs no Rust toolchain.

## Installation

```bash
pip install unitsml
```

The package installs its exact-pinned siblings (`asciiunits` for expression parsing and `unitsdb-locale` for localization) automatically. Install the matching `unitsdb` wheel for direct dataset lookups:

```bash
pip install unitsdb
```

## Usage

```python
import unitsml

result = unitsml.convert("1", "km", "m")
print(result["magnitude"])  # 1000
```

`unitsml.evaluate(request)` is the general wrapper: it evaluates exact string magnitudes and unit operands. A textual operand supplies an `expression`, which the installed `asciiunits` package parses:

```python
import unitsml

result = unitsml.evaluate({
    "op": "convert",
    "left": {"value": "1", "expression": "km"},
    "right": {"expression": "m"},
})
print(result["magnitude"])
```

The native result preserves exact rational text and quantity metadata: the value mapping carries `magnitude`, `canonical_magnitude`, `dimension_id`, `dimensions`, `scale` and `terms` (operations that compare or reduce return the corresponding scalar).

### Equivalency conversions

`convert(value, source, target, equivalence=None)` is the typed helper for the common conversion call. The optional `equivalence` enables the cross-dimension equivalency relations — `spectral`, `mass_energy` or `temperature_energy`:

```python
unitsml.convert("500", "nm", "THz", equivalence="spectral")["magnitude"]
# "149896229/250000"
```

### Logarithmic levels

Logarithmic level units convert through the same path. A level whose power is not exact raises `EvaluationError` with code `inexact_power`:

```python
unitsml.convert("0", "dBm", "W")["magnitude"]  # "1/1000"
```

Levels such as `dBW`, `dBV` and `dBuV` that the installed AsciiUnits grammar does not parse as expressions can be named directly as `terms` in `evaluate`.

### UCUM codes

`to_ucum(expression)` encodes an AsciiUnits unit expression as its UCUM code string, and `from_ucum(code)` decodes a UCUM code into the native parsed result mapping, resolved against the installed UnitsDB data:

```python
unitsml.to_ucum("kg*m/s^2")   # "kg.m.s-2"
unitsml.from_ucum("kg.m.s-2") # {"terms": [...]}
```

UCUM refusals — a unit, prefix or exponent without a UCUM spelling, an unknown UCUM atom, or an empty or malformed code — raise `UcumError`, an `EvaluationError` subclass with code `ucum_error`.

## Errors

`evaluate` returns the native value mapping on success and raises a typed error on refusal:

| Error class | Meaning |
|-------------|---------|
| `UnitsMLError` | Base exception; exposes `outcome_class`, `error`, `code` and `detail` |
| `EvaluationError` | Typed refusal of the requested operation |
| `IndeterminateError` | The result is indeterminate (for example division by zero) |
| `ResourceLimitError` | Subclass of `EvaluationError`: the native arithmetic budget was reached |
| `UcumError` | Subclass of `EvaluationError`: the requested UCUM code or expression was refused |
| `NativeRuntimeError` | The native extension or its reply could not be used |

`evaluate_wire(request)` is the low-level wire ABI: it accepts JSON text (`str`) or UTF-8 `bytes`, sends the version-1 structural request unchanged, and returns the complete ABI envelope without interpreting it. The wire operations are `identify`, `resolve`, `convert`, `add`, `subtract`, `multiply`, `divide`, `scale`, `divide_by`, `compare`, `ratio`, `to_ucum` and `from_ucum`.

## Localization

`unitsml.localization` adapts UnitsML terms and expressions to the [`unitsdb-locale`](https://github.com/unitsml/unitsdb-locale) model and renders localized forms from its conformance corpus. Terms use UnitsDB identities only; both UnitsML (`u:meter`) and UnitsDB (`NISTu1`) identifiers resolve to the UnitsML identity (`u:meter`, `p:kilo`). Pass a corpus with `Localization.from_path(...)` or the `UNITSDB_LOCALE_CORPUS` environment variable:

```python
from unitsml.localization import Localization

loc = Localization.from_path("path/to/conformance/index.json")

loc.display_name({"unit": "NISTu1"}, "de")
loc.format({"unit": "u:meter"}, "5", "other", "de")
```

`unitsml.localization` is separate from the unit renderers: it renders localized names and expressions and does not provide UnitsML XML, MathML, LaTeX, AsciiMath, Unicode or HTML renderers.

## Not yet supported

- **Renderers** — UnitsML XML, MathML, LaTeX, AsciiMath, Unicode and HTML rendering is not available in the Python wheel (0 of 93 render corpus rows executed). No renderer is emulated or faked.
- **Caller-supplied conversion definitions** — definition execution, `initialUnit` resolution and typed conversion-XML refusals are not supported (16 of 41 conversion corpus rows).

See [CLI, MCP, and feature coverage](/software/tools-and-capabilities) for the cross-runtime capability matrix.

## Companion packages

The Python runtime is published as a small set of packages:

| Package | Role |
|---------|------|
| `unitsml` | Exact evaluation and conversion, equivalency, logarithmic levels, UCUM and localization |
| [`unitsdb`](/software/unitsdb-py) | Source-pinned UnitsDB dataset and lookup tables |
| `asciiunits` | Native structural parser for edition-2 AsciiUnits expressions |

```python
import asciiunits

asciiunits.parse("km/h")
```

## Features

<div class="ruby-features">
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
    </div>
    <h4>Exact evaluation</h4>
    <p>Exact rational magnitudes through a native extension; numeric fields stay exact strings on the wire.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    </div>
    <h4>Native speed, no toolchain</h4>
    <p>Platform wheels bundle the compiled PyO3 extension (abi3), so installing needs no Rust toolchain.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
    </div>
    <h4>Typed errors</h4>
    <p>Refusals raise typed exceptions carrying the native outcome class, error code and detail.</p>
  </div>
</div>
