---
title: unitsml-rs
description: Rust library for exact UnitsML quantity algebra — conversions, equivalency, logarithmic levels, UCUM codes and localized names
---

# unitsml-rs

<div class="page-links">
  <a href="https://github.com/unitsml/unitsml-rs" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
    <span>View on GitHub</span>
  </a>
</div>

The Rust runtime for UnitsML: exact quantity algebra over the pinned UnitsDB register. Construct operands from resolved unit leaves with signed rational powers, or pass the structural model from the AsciiUnits Rust parser to `terms_from_asciiunits`. The crate is the engine behind the [Python runtime](/software/unitsml-py) and has no independent text parser of its own.

## Installation

```bash
cargo add unitsml-rs
```

`unitsml-rs` depends on the separately packaged [`unitsdb-rs`](/software/unitsdb-rs) dataset crate and needs no runtime network lookup. To parse unit text, add the `asciiunits` crate, the shared AsciiUnits PARG parser:

```bash
cargo add asciiunits
```

## Usage

```rust
use unitsml_rs::{rational, Quantity, Register, UnitTerm};

fn main() -> Result<(), unitsml_rs::Error> {
    let db = Register::default();
    let celsius = db.resolve(&[UnitTerm::new("degC")])?;
    let kelvin = db.resolve(&[UnitTerm::new("K")])?;
    let room = Quantity::new(rational("20")?, celsius);
    let converted = room.convert(&kelvin)?;
    assert_eq!(converted.magnitude(), &rational("293.15")?);
    Ok(())
}
```

Magnitudes and dimension exponents are arbitrary-precision rationals. Composite units retain the exact canonical factor and cancel zero dimension exponents. Use `Register::identify` and `IdentifiedQuantity::new` to construct a quantity from known UnitsDB identities even when conversion or scale data is unavailable or inconsistent; `IdentifiedQuantity::with_conversions` checks those data before producing a quantity suitable for arithmetic.

## Conversions

`Quantity::convert` aligns canonical values and checks dimensions. Affine (temperature) offsets apply only on a lone power-1 unit; a difference converts without either endpoint offset. Divide-by-zero has result class `indeterminate`; other typed refusals have class `error`.

### Equivalency conversions

`Quantity::convert_with_equivalence` converts across dimensions through a named physical equivalence from the `equivalency` module, using the exact 2019 SI defining constants:

| Equivalence | Relation |
|-------------|----------|
| `spectral` | wavelength, frequency, photon energy and wavenumber |
| `mass_energy` | mass and energy, through E = mc² |
| `temperature_energy` | thermodynamic temperature and energy, through E = k_B·T |

```rust
use unitsml_rs::{rational, Quantity, Register, UnitTerm};

fn main() -> Result<(), unitsml_rs::Error> {
    let db = Register::default();
    let nanometre = UnitTerm { prefix: Some("n".to_owned()), ..UnitTerm::new("m") };
    let terahertz = UnitTerm { prefix: Some("T".to_owned()), ..UnitTerm::new("Hz") };
    let photon = Quantity::new(rational("500")?, db.resolve(&[nanometre])?);
    let frequency = photon.convert_with_equivalence(&db.resolve(&[terahertz])?, "spectral")?;
    assert_eq!(frequency.magnitude(), &rational("149896229/250000")?);
    Ok(())
}
```

A target with the same dimension ignores the equivalence and converts plainly. A difference operand refuses with `Error::EquivalenceDifference`; an unknown name, an unclassifiable dimension and an unrelated pair refuse with `Error::UnknownEquivalence`, `Error::UnclassifiableDimension` and `Error::EquivalenceMismatch`.

### Logarithmic levels

A logarithmic level unit is a single unit at power 1 whose UnitsDB record carries `logarithmic_conversion`: `L = coefficient · log_base(x / x0)` and `x = x0 · base^(L / coefficient)`, with `x0 = reference_value · reference_unit`. `Quantity::convert` detects a level on either side and converts level→linear, linear→level and level→level in exact rational arithmetic. Base-10 powers are exact only for integer exponents (including ratio 1), and base-e powers only for ratio 1; any other power or logarithm refuses with `Error::InexactPower`.

### UCUM codes

`to_ucum` composes the UCUM code of a formula's terms from the `ucum` identifiers on their UnitsDB unit and prefix records (`kg.m.s-2`, `Cel`, `MHz`); `to_ucum_model` does the same for an AsciiUnits structural model. `from_ucum` reads a UCUM code back into terms through the same codes.

```rust
use unitsml_rs::{from_ucum, rational, to_ucum, UnitTerm};

fn main() -> Result<(), unitsml_rs::Error> {
    let terms = [
        UnitTerm { prefix: Some("k".to_owned()), ..UnitTerm::new("g") },
        UnitTerm::new("m"),
        UnitTerm { power: rational("-2")?, ..UnitTerm::new("s") },
    ];
    assert_eq!(to_ucum(&terms)?, "kg.m.s-2");

    let parsed = from_ucum("kg.m.s-2")?;
    Ok(())
}
```

A prefix is part of the term (`prefix` on a `UnitTerm`), as the kilogram example shows: the AsciiUnits parser produces `k` + `g`, and UCUM codes are composed from the `ucum` identifiers of the unit and prefix records.

Roots, fractional powers, dimensions, units without a code, and numeric factors refuse with `Error::Ucum`; so do empty codes, broken atoms and unknown atoms.

## Caller register

`Register::insert` accepts caller affine coefficients and an exact dimension vector. The vector must match the pinned structure, and any coefficients already published by UnitsDB must agree within the reference relative tolerance of 10⁻⁹ (exact at zero). Register instances are independent.

## C and JSON entry points

The native library exports ABI version 1 through `include/unitsml.h`. Pass a length-delimited UTF-8 JSON request to `unitsml_evaluate_json_v1` and free its returned buffer with `unitsml_free_json_v1`. Rust callers can also use `evaluate_json`.

```json
{"op":"convert","left":{"value":"20","model":{"unitName":"degC"}},"right":{"terms":[{"unit":"K"}]}}
```

Operations are `identify`, `resolve`, `convert`, `add`, `subtract`, `multiply`, `divide`, `compare`, `ratio`, `scale`, `divide_by`, `to_ucum`, and `from_ucum`. An operand has a string `value`, optional boolean `difference`, and either `model` or `terms`. A term has a string `unit` and optional string `prefix` and `power`. Omitting both unit forms makes a scalar. `convert` needs only the target unit on the right, and accepts an optional `equivalence` string (`spectral`, `mass_energy`, or `temperature_energy`). `scale` and `divide_by` take a string `scalar`. `to_ucum` takes an operand and returns the UCUM code string; `from_ucum` takes a string `code` and returns the identified `terms`. Optional `register` entries supply `unit`, `dimensions`, `factor`, and `offset` (default zero). Numeric fields and register dimension exponents are exact strings.

Replies carry `abi_version` and `class`. An `identify` value contains exact `magnitude` and resolved `terms`. A conversion-ready quantity value contains `magnitude`, `canonical_magnitude`, `dimension_id`, `dimensions`, `scale`, and resolved `terms`. `compare` returns −1, 0, or 1, `ratio` returns a rational string, and `to_ucum` returns a UCUM code string; `from_ucum` returns an object with its `terms`. Refusals carry an `error` object with a stable `code` and a diagnostic `detail`: `convert` refusals use `unknown_equivalence`, `unclassifiable_dimension`, `equivalence_mismatch`, `equivalence_difference`, `conversion_error`, and `inexact_power`; UCUM refusals use `ucum_error`.

## Localization

The `localization` module (Cargo feature `localization`, enabled by default) renders localized display names and expressions through the `unitsdb-locale` crate, which embeds a large conformance corpus. Builds that only need the quantity algebra and the JSON ABI can disable default features to leave `unitsdb-locale` out of the dependency graph:

```toml
[dependencies]
unitsml-rs = { version = "0.1", default-features = false }
```

`Localization::new()` loads the bundled corpus; `display_name`, `format` and `format_expression` render a resolved `UnitTerm` or a slice of terms for a locale and width (`long`, `short` or `narrow`).

## Not yet supported

- **Renderers** — UnitsML XML, MathML, LaTeX, AsciiMath, Unicode and HTML rendering is not provided.
- **XML conversion definitions** — no XML conversion-definition interpreter; callers supply affine factors through `Register::insert` instead.
- No exchange-rate or discrete operations, uncertainty, or GUM evaluator are provided.

See [CLI, MCP, and feature coverage](/software/tools-and-capabilities) for the cross-runtime capability matrix.

## Testsuite replay

The unpublished `testsuite-replay` package replays the unitsml-testsuite F40 quantity rows, the newest conversion corpus generation, and the UCUM corpus at the commit unitsml-ruby pins. Rows that need an XML conversion-definition interpreter are listed as refusals with a reason.

## Features

<div class="ruby-features">
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
    </div>
    <h4>Exact algebra</h4>
    <p>Arbitrary-precision rational magnitudes and dimension exponents, with typed refusals for every inexact or inconsistent operation.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    </div>
    <h4>Bundled UnitsDB register</h4>
    <p>The pinned dataset is embedded; neither crate needs a runtime network lookup.</p>
  </div>
  <div class="ruby-feature">
    <div class="ruby-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
    </div>
    <h4>C and JSON ABI</h4>
    <p>A version-1 JSON ABI over a C entry point lets other languages drive the same engine, as the Python runtime does.</p>
  </div>
</div>
