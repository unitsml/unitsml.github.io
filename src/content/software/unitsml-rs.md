---
title: unitsml-rs
description: Rust library for exact UnitsML quantity algebra — conversions, equivalency, logarithmic levels, UCUM codes, renderers, conversion definitions, CLI and localized names
---

# unitsml-rs

<div class="page-links">
  <a href="https://github.com/unitsml/unitsml-rs" target="_blank" rel="noopener" class="link-card">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
    <span>View on GitHub</span>
  </a>
</div>

The Rust runtime for UnitsML: exact quantity algebra over the pinned UnitsDB register, plus formula renderers, conversion definitions, UCUM codes, localized names and an optional command line. Construct operands from resolved unit leaves with signed rational powers, or pass the structural model from the AsciiUnits Rust parser to `terms_from_asciiunits`. The crate is the engine behind the [Python runtime](/software/unitsml-py); its optional `cli` feature adds an `unitsml` binary that parses text through the `asciiunits` crate.

## Installation

```bash
cargo add unitsml-rs
```

`unitsml-rs` depends on the separately packaged [`unitsdb-rs`](/software/unitsdb-rs) dataset crate and needs no runtime network lookup. To parse unit text in Rust, add the `asciiunits` crate, the shared AsciiUnits PARG parser:

```bash
cargo add asciiunits
```

The optional `cli` feature builds the `unitsml` command line binary:

```bash
cargo install unitsml-rs --features cli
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

## Renderers

The `render` module (Cargo feature `render`, enabled by default) renders a parsed AsciiUnits structural model as normalized text, UnitsML XML, MathML, LaTeX, AsciiMath, HTML or Unicode. `split_input` splits a `unitsml(...)` input into the post-extras text and the inline `key: value` extras (`name`, `symbol`, `multiplier`, `value`, `quantity`); `render_model` takes the model, the text, the extras, render options and a `RenderFormat`:

```rust
use serde_json::json;
use unitsml_rs::{render_model, split_input, RenderFormat, RenderOptions};

fn main() -> Result<(), unitsml_rs::RenderError> {
    let model = json!({"unitName": "m"});
    let (text, extras) = split_input("unitsml(m, value: 10.5)");
    let rendered = render_model(&model, &text, &extras, &RenderOptions::default(), RenderFormat::Unicode)?;
    assert_eq!(rendered, "10.5 m");
    Ok(())
}
```

`RenderFormat` names are `norm_text`, `xml`, `mathml`, `latex`, `asciimath`, `html` and `unicode`; `RenderOptions` carries `multiplier`, `value` and `explicit_parenthesis` overrides. A malformed model refuses with `RenderError::InvalidModel`, missing render data with `RenderError::Data`, and a MathML serialization refusal with `RenderError::Mathml` (`code()` returns `invalid_request` or `render_error`).

The MathML serializer is the plurimath `mml-rs` v4 stack. `mml-rs 0.1.1` does not compile for `wasm32-unknown-unknown`, so wasm builds use `--no-default-features --features localization`.

## Caller register

`Register::insert` accepts caller affine coefficients and an exact dimension vector. The vector must match the pinned structure, and any coefficients already published by UnitsDB must agree within the reference relative tolerance of 10⁻⁹ (exact at zero). Register instances are independent.

## Conversion definitions

`Definition` executes a UnitsML 1.0 conversion element. `Float64ConversionFrom` is the exact linear equation `y = d + (b / c)(x + a)` forward and `x = (c / b)(y - d) - a` inverse, with the lexical decimal attributes preserved verbatim; `SpecialConversionFrom` and `WSDLConversionFrom` are refused, never approximated. Parse a definition with `Definition::from_xml(xml, document_units)` or `Definition::from_model`, evaluate it with `forward` / `inverse`, and resolve its `initialUnit` against document-local units or the register with `resolve_initial_unit`. `Definitions` collects caller overrides and `Register::set_definitions` applies them to a register: each definition replaces that unit's canonical factor and offset for the request and must agree with the published data within the reference relative tolerance. `decode_definitions` decodes the wire `{key, xml}` array.

```rust
use unitsml_rs::{Definition, Definitions};

fn main() -> Result<(), unitsml_rs::Error> {
    let kelvin = r#"<Float64ConversionFrom xml:id="K_from_degC" initialUnit="#NISTu23" finalAddend="273.15" exact="true"/>"#;
    let definition = Definition::from_xml(kelvin, Default::default())?;
    let value = definition.forward(&unitsml_rs::rational("20")?)?;
    assert_eq!(value, unitsml_rs::rational("293.15")?);

    let mut definitions = Definitions::new();
    definitions.insert("K", definition);
    Ok(())
}
```

## C and JSON entry points

The native library exports ABI version 1 through `include/unitsml.h`. Pass a length-delimited UTF-8 JSON request to `unitsml_evaluate_json_v1` and free its returned buffer with `unitsml_free_json_v1`. Rust callers can also use `evaluate_json`.

```json
{"op":"convert","left":{"value":"20","model":{"unitName":"degC"}},"right":{"terms":[{"unit":"K"}]}}
```

Operations are `identify`, `resolve`, `convert`, `add`, `subtract`, `multiply`, `divide`, `compare`, `ratio`, `scale`, `divide_by`, `to_ucum`, `from_ucum`, `canonical`, `definition`, `resolve_initial_unit` and `render`. An operand has a string `value`, optional boolean `difference`, and either `model` or `terms`. A term has a string `unit` and optional string `prefix` and `power`. Omitting both unit forms makes a scalar. `convert` needs only the target unit on the right, and accepts an optional `equivalence` string (`spectral`, `mass_energy`, or `temperature_energy`). `scale` and `divide_by` take a string `scalar`. `to_ucum` takes an operand and returns the UCUM code string; `from_ucum` takes a string `code` and returns the identified `terms`. Optional `register` entries supply `unit`, `dimensions`, `factor`, and `offset` (default zero); `definitions` supplies caller conversion definitions as `{key, xml}` entries and `document_units` maps document-local `#fragment` identifiers to caller values. `canonical` returns the canonical `factor` and `offset` of the operand (including any `definitions`); `definition` evaluates a conversion element `xml` with optional `document_units`, `direction` (`forward` or `inverse`) and `input`, returning `kind`, `id`, `exact`, `initial_unit`, `lexical` decimals and the evaluated `value`; `resolve_initial_unit` returns `document_units` values first and register identities second; `render` takes `format` and a `left` operand with `model`, `text`, optional `extras` and `options`, returning the rendered string. Numeric fields and register dimension exponents are exact strings.

Replies carry `abi_version` and `class`. An `identify` value contains exact `magnitude` and resolved `terms`. A conversion-ready quantity value contains `magnitude`, `canonical_magnitude`, `dimension_id`, `dimensions`, `scale`, and resolved `terms`. `compare` returns −1, 0, or 1, `ratio` returns a rational string, `to_ucum` returns a UCUM code string, `from_ucum` returns an object with its `terms`, and `render` returns the rendered string. Refusals carry an `error` object with a stable `code` and a diagnostic `detail`: `convert` refusals use `unknown_equivalence`, `unclassifiable_dimension`, `equivalence_mismatch`, `equivalence_difference`, `conversion_error`, and `inexact_power`; UCUM refusals use `ucum_error`; conversion-definition refusals use `conversion_error`; render data and MathML refusals use `render_error`.

## Localization

The `localization` module (Cargo feature `localization`, enabled by default) renders localized display names and expressions through the `unitsdb-locale` crate, which embeds a large conformance corpus. Builds that only need the quantity algebra and the JSON ABI can disable default features to leave `unitsdb-locale` and the renderers' `mml-rs` dependency out of the graph:

```toml
[dependencies]
unitsml-rs = { version = "0.1", default-features = false }
```

`Localization::new()` loads the bundled corpus; `display_name`, `format` and `format_expression` render a resolved `UnitTerm` or a slice of terms for a locale and width (`long`, `short` or `narrow`).

## Command line

The optional `cli` feature builds the `unitsml` binary and enables the `render` feature. It mirrors the unitsml-ruby and unitsml-ts CLIs:

```bash
unitsml parse m/s
unitsml parse m/s --format latex
unitsml parse "unitsml(m, value: 10.5)" --format unicode
unitsml parse unitsml(degK) --json
unitsml convert 100 km/h --to m/s
unitsml convert 500 nm --to THz --equivalence spectral
unitsml convert 30 dBm --to W
unitsml lookup degK
unitsml lookup k --prefixes
```

- `parse EXPRESSION [--format FORMAT] [--json]` parses a `unitsml(...)` expression, prints the normalised text, dimension and primary quantity kind, and with `--format` renders `ucum` or one of `xml`, `mathml`, `latex`, `asciimath`, `html` and `unicode`. Inline `key: value` extras are passed to the renderers; `--json` adds `format` and `render`.
- `convert VALUE UNIT --to TARGET [--equivalence NAME] [--definitions FILE] [--decimal] [--json]` converts an integer, decimal or rational value with an optional equivalence (`spectral`, `mass_energy`, `temperature_energy`) or a UnitsML conversion-definition XML file.
- `lookup QUERY [--quantities | --prefixes | --dimensions] [--json]` finds UnitsDB units, quantities, prefixes or dimensions.
- `version` and `help [COMMAND]` print the version and usage.

Exit status is `0` on success, `1` for a UnitsML error or lookup miss, and `2` for a usage error.

## Not yet supported

- No exchange-rate or discrete operations, uncertainty, or GUM evaluator are provided.
- MathML rendering needs `mml-rs 0.1.1`, so `wasm32-unknown-unknown` builds disable the `render` feature.

See [CLI, MCP, and feature coverage](/software/tools-and-capabilities) for the cross-runtime capability matrix.

## Testsuite replay

The unpublished `testsuite-replay` package replays the unitsml-testsuite F40 quantity rows, all conversion corpus rows (41 of 41, including caller definitions and typed refusals), the UCUM corpus and the render corpus (91 render rows across the seven formats) at the commit unitsml-ruby pins.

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
