---
title: CLI, MCP, and feature coverage
description: The unitsml command line, the unitsml-mcp Model Context Protocol server, and the capability matrix across the Ruby, TypeScript, Python and Rust runtimes
---

# CLI, MCP, and feature coverage

UnitsML ships four runtimes — Ruby, TypeScript, Python and Rust — with a shared command line in Ruby and TypeScript, an MCP server in TypeScript, and the same core conversions and unit operations across all four. This page covers the command line, the MCP server, and what each runtime supports today.

## Command line

The `unitsml` executable is installed by both the Ruby gem and the TypeScript npm package and exposes the same commands:

| Command | Ruby | TypeScript |
|---------|------|------------|
| `unitsml parse EXPRESSION [--format FORMAT] [--json]` | Yes | Yes |
| `unitsml convert VALUE UNIT --to TARGET [--equivalence NAME] [--decimal] [--json]` | Yes | Yes |
| `unitsml convert ... --definitions FILE` | Yes | — |
| `unitsml lookup QUERY [--quantities, --prefixes or --dimensions] [--json]` | Yes | Yes |
| `unitsml version` | Yes | Yes |
| `unitsml help [COMMAND]` | Yes | Yes |

`parse` summarizes a parsed expression: normalised text, dimension and primary quantity kind. With `--format` (`xml`, `mathml`, `latex`, `asciimath`, `html` or `unicode`), it renders one format; with `--json` it prints a machine-readable object. `convert` takes an integer, decimal or rational value (`100`, `1.5`, `3/2`) and prints the exact rational by default, or the float with `--decimal`; `--equivalence` accepts `spectral`, `mass_energy` or `temperature_energy`. `lookup` finds a UnitsDB record by symbol, identifier or name; the default collection is units.

In Ruby, `--definitions FILE` names a UnitsML `<Unit>` document whose `Float64ConversionFrom` supplies a missing conversion hop.

```bash
# Ruby (gem install unitsml)
unitsml parse "unitsml(m/s)"
unitsml parse "unitsml(m/s)" --format latex
unitsml convert 100 km/h --to m/s
unitsml convert 500 nm --to THz --equivalence spectral
unitsml lookup degK
unitsml lookup kilo --prefixes
```

```bash
# TypeScript (npx --package unitsml unitsml ...)
npx --package unitsml unitsml parse 'unitsml(degK)' --json
npx --package unitsml unitsml parse m/s --format latex
npx --package unitsml unitsml convert 100 km/h --to m/s
npx --package unitsml unitsml convert 500 nm --to THz --equivalence spectral
npx --package unitsml unitsml lookup work --quantities --json
```

Exit codes are the same in both runtimes: `0` on success, `1` on a UnitsML error (an unparseable expression, a failed conversion, or a lookup with no match), and `2` on a usage error, with the message on stderr.

## MCP server

The TypeScript package ships `unitsml-mcp`, a Model Context Protocol server that exposes the runtime to MCP clients over stdio (JSON-RPC 2.0, newline-delimited, no extra dependencies). It is installed with the `unitsml` package, not as a separate package:

```json
{
  "mcpServers": {
    "unitsml": {
      "command": "npx",
      "args": ["-y", "--package", "unitsml", "unitsml-mcp"]
    }
  }
}
```

It exposes six tools:

| Tool | Arguments | Result |
|------|-----------|--------|
| `parse_unit` | `expression` | `norm_text`, `dimension_id`, `dimension_vector`, `quantity_kind` |
| `render_unit` | `expression`, `format` (`xml`, `mathml`, `latex`, `asciimath`, `html`, `unicode`) | the render |
| `convert_quantity` | `value`, `from`, `to`, optional `equivalence` | exact `value` (rational string), `decimal`, `unit` |
| `lookup_unit` | `query`, optional `limit` | matching UnitsDB units: identifiers, names, symbols, primary quantity kind, scale, unit system, root flag |
| `to_ucum` | `expression` | the UCUM code, `{ "ucum": "..." }` |
| `from_ucum` | `code` | the parsed UnitsML expression: `norm_text`, `dimension_id`, `dimension_vector`, `quantity_kind` |

A unit error — an unparseable expression, a failed conversion, no matching record, a UCUM refusal — comes back as a tool result with `isError: true` and the typed error message. An unknown tool or method is a JSON-RPC error.

## Capability matrix

| Capability | Ruby | TypeScript | Python | Rust |
|------------|------|------------|--------|------|
| Parse AsciiUnits expressions | Yes | Yes | Yes (`asciiunits`) | Through the AsciiUnits parser (`terms_from_asciiunits`); no independent text parser |
| Renderers: UnitsML XML, MathML, LaTeX, AsciiMath, Unicode, HTML | Yes | Yes | **Not yet** | **Not yet** |
| Exact conversion and arithmetic | Yes | Yes | Yes | Yes |
| Equivalency: `spectral`, `mass_energy`, `temperature_energy` | Yes | Yes | Yes | Yes |
| Logarithmic level conversions | Yes | Yes | Yes | Yes |
| UCUM encode/decode | Yes | Yes | Yes | Yes |
| Localized display names | Yes (via `unitsdb-locale`) | Yes (`unitsml/localization`) | Yes (`unitsml.localization`) | Yes (`localization` feature, default on) |
| Caller-supplied conversion definitions | Yes (`definitions:`) | Yes (`ConversionDefinition`, `withRegister`) | **Not yet** | Partial: `Register::insert` factors; no XML definition interpreter |

The Python runtime is a thin wrapper over the Rust engine, so it shares the Rust core's conversions, equivalency, logarithmic levels, UCUM and localization. Neither Python nor Rust provides the six unit renderers today. Python also does not yet execute caller-supplied conversion definitions (definition execution, `initialUnit` resolution and typed conversion-XML refusals are unsupported).

## Feature notes

### Equivalency conversions

All four runtimes convert across dimensions when an equivalence names the physical relation, using the exact 2019 SI defining constants (c, h and k_B) in rational arithmetic:

| Equivalence | Relation |
|-------------|----------|
| `spectral` | wavelength (length), frequency (time⁻¹), photon energy and wavenumber (length⁻¹), related through c, h, E = hc/λ and ν = c/λ |
| `mass_energy` | mass and energy, through E = mc² |
| `temperature_energy` | thermodynamic temperature and energy, through E = k_B·T, with the affine temperature offset included |

A matching dimension ignores the equivalence and converts plainly. A difference quantity, an unrelated pair, an unclassifiable dimension and an unknown name are refused.

```python
unitsml.convert("500", "nm", "THz", equivalence="spectral")["magnitude"]  # "149896229/250000"
```

```ts
(await (await Quantity.parse(500, "nm")).convertTo("THz", { equivalence: "spectral" })).value.toString()
// "149896229/250000"
```

```ruby
Unitsml::Quantity.new(value: 500, unit: "nm").convert_to("THz", equivalence: :spectral).value
# => (149896229/250000)
```

```rust
let nanometre = UnitTerm { prefix: Some("n".to_owned()), ..UnitTerm::new("m") };
let terahertz = UnitTerm { prefix: Some("T".to_owned()), ..UnitTerm::new("Hz") };
let photon = Quantity::new(rational("500")?, db.resolve(&[nanometre])?);
let frequency = photon.convert_with_equivalence(&db.resolve(&[terahertz])?, "spectral")?;
```

### Logarithmic levels

A unit carrying `logarithmic_conversion` in UnitsDB (schema 2.3.0 — decibel, dBm, neper, bel, …) defines a level `L = coefficient · log_base(x / x0)`, where `x0 = reference_value · reference_unit` (a dimensionless ratio when `reference_unit` is absent). Conversions cross between the level and its reference dimension: 30 dBm → W is 1, 1 W → dBm is 30, 10 dB → m/m is 10.

The relation stays exact rational arithmetic: a power or logarithm that is not rational — 3 dBm in W is 10^(3/10) W — is refused (`InexactPowerError` in Ruby and TypeScript, `EvaluationError` with code `inexact_power` in Python, `Error::InexactPower` in Rust).

### UCUM codes

`to_ucum` composes a parsed formula's UCUM code and `from_ucum` reads a UCUM code back into a formula, through the `ucum` identifiers on the UnitsDB units and prefixes. A formula is a product of unit powers, which UCUM writes with `.` and a signed exponent: `kg*m/s^2` → `kg.m.s-2`, `degC` → `Cel`, `km/h` → `km.h-1`. Roots, fractional powers, dimensions and units without a UCUM code are refused, as are codes with an unknown unit, a numeric factor or a broken atom. Ruby and TypeScript replay the shared unitsml-testsuite UCUM corpus.

### Localized display names

Each runtime renders localized display names and expressions through the `unitsdb-locale` model, using UnitsDB identities only (never CLDR or other source-specific identifiers):

- **Ruby** — via the `unitsdb-locale` gem.
- **TypeScript** — the `unitsml/localization` entry (`displayName`, `format`, `formatExpression`) over the bundled conformance corpus.
- **Python** — `unitsml.localization` (`Localization.from_path(...)` or `UNITSDB_LOCALE_CORPUS`).
- **Rust** — the `localization` module, behind the default Cargo feature of the same name.

Localized rendering is separate from the six unit renderers; the Python module, for example, renders localized names and expressions and does not provide UnitsML XML, MathML, LaTeX, AsciiMath, Unicode or HTML output.

### Renderers and caller conversion definitions

Ruby and TypeScript render UnitsML XML, MathML, LaTeX, AsciiMath, Unicode and HTML and execute caller-supplied conversion definitions:

- **Ruby** — `definitions:` on `convert_to` accepts `Unitsml::Conversion::Definition` objects built from `Float64ConversionFrom` XML.
- **TypeScript** — `ConversionDefinition.fromXml` executes a `Float64ConversionFrom` document, and `withRegister` supplies factors and offsets for units UnitsDB cannot convert.

Neither Python nor Rust provides the six renderers, and neither interprets XML conversion definitions. Rust's `Register::insert` still accepts caller affine coefficients and exact dimension vectors. Python's support matrix records 0 of 93 render corpus rows executed and 16 of 41 conversion corpus rows unsupported.

## Related pages

- [unitsml-ruby](/software/unitsml-ruby) and [unitsdb-ruby](/software/unitsdb-ruby)
- [unitsml-ts](/software/unitsml-ts) and [unitsdb-ts](/software/unitsdb-ts)
- [unitsml-py](/software/unitsml-py) and [unitsdb-py](/software/unitsdb-py)
- [unitsml-rs](/software/unitsml-rs) and [unitsdb-rs](/software/unitsdb-rs)
