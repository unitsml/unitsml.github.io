---
title: "Introducing UnitsML: machine-readable units of measure that machines can check"
date: 2026-12-26
authors:
  - UnitsML Team
description: UnitsML is a set of models for encoding units of measure and quantities so that software can resolve, check, and convert them. An introduction to the model, UnitsDB, the software, and the CalConnect TC UNITS governance behind it.
---

# Introducing UnitsML: machine-readable units of measure that machines can check

Scientific data is only as trustworthy as the numbers attached to it, and a
number is only meaningful next to its unit. Yet the unit itself is usually
stored as a short string — `m`, `lb`, `mm`, `rem/h` — that a human reader
interprets from context and a computer cannot interpret at all.

UnitsML is a set of models for **unambiguously encoding and identifying
scientific units of measure and quantities**. It gives a unit an identifier, a
name, symbols in several notations, a dimension, a system, and conversion
factors, so that a machine can resolve what a value means, check that the value
is dimensionally sane, and convert it into another unit without guessing.

It is developed in CalConnect TC UNITS, and it is not a document format you
adopt wholesale: it is designed to be incorporated into other markup languages
and data formats. This post introduces the pieces — the model, the database, the
software — and how they fit together.

## Why a unit string is not enough

Units look trivial because humans are good at them. We compare distances,
durations, and weights effortlessly using an internal sense of scale. The
trouble starts when the unit has to travel: into a file, across an
organization, into a database that will still be read in twenty years.

Three familiar ways of writing a unit down each fail in a different way.

**Code lists** carry an arbitrary selection of units with fixed codes. They are
static and rigid: the set of units is decided once, by one community, and
anything outside it cannot be expressed.

**Symbols** are lightweight but stop being unique the moment you leave the SI.
`nm` is nanometres or nautical miles, depending on who wrote it.

**Names** are descriptive but not standardized. Is a "pound" a US pound of about
453.6 g, a metric pound of 500 g, a troy pound, or an avoirdupois pound? Is `lb`
a pound-mass or a pound-force?

The consequences are not hypothetical. In 1999 NASA lost the $125 million Mars
Climate Orbiter because one engineering team expressed thruster firings in
pound-seconds while another used newton-seconds; the spacecraft arrived at Mars
on the wrong trajectory and was destroyed. In 1985, during a Strategic Defense
Initiative test, the shuttle Discovery flew upside-down over Maui because a
guidance system expected nautical miles and received feet — 10,023 feet was read
as 10,023 nautical miles, and a mirror pointed at the sky instead of the
ground.

In day-to-day data exchange the damage is quieter but cumulative. Units are
*implicit*, assumed from context and never stated; *ambiguous*, because one
symbol serves several quantities; *inconsistent*, because two databases hold
different code lists for the same unit; and *lost in translation*, because every
conversion between systems is another chance to introduce an error. A dataset
whose units have drifted is worse than a dataset with no units at all, because
it looks usable.

## What UnitsML provides

UnitsML is a vocabulary for saying what a unit *is*. At its centre is the
`Unit` element, which carries everything needed to identify a unit and relate it
to others:

- a unique identifier (`xml:id`);
- one or more names and symbols, in ASCII, Unicode, HTML, LaTeX, and MathML
  representations;
- the unit system it belongs to — SI, CGS, inch-pound, and so on;
- a dimensional reference, which is what makes dimensional analysis possible;
- conversion factors to other units.

```xml
<Unit xml:id="m" dimensionURL="#dim_L">
  <UnitName>metre</UnitName>
  <UnitSymbol typeface="ASCII">m</UnitSymbol>
  <UnitDefinition>
    The metre is the length of the path travelled by light in vacuum
    during a time interval of 1/299 792 458 of a second.
  </UnitDefinition>
</Unit>
```

The UnitsML XML Schema is maintained at
[schema.unitsml.org](https://schema.unitsml.org), with namespace
`https://schema.unitsml.org/unitsml/1.0`, and defines five top-level
containers: `UnitSet`, `QuantitySet`, `DimensionSet`, `PrefixSet`, and
`CountedItemSet`. The containers are independent — you can use `UnitSet` alone,
or combine as many as your application needs.

### Units, quantities, dimensions

Three of those containers work together, and the relationship between them is
the point of the whole exercise.

A **quantity** is a measurable property: length, mass, force, energy. Each
quantity is typed as `base` or `derived` and references the units that can
express it. A **dimension** expresses a unit or a quantity in terms of the
seven SI base quantities — length, mass, time, electric current,
thermodynamic temperature, amount of substance, and luminous intensity — each
raised to a power:

```xml
<Dimension xml:id="dim_LMT-2">
  <Length symbol="L" powerNumerator="1"/>
  <Mass symbol="M" powerNumerator="1"/>
  <Time symbol="T" powerNumerator="-2"/>
</Dimension>
```

That is the dimension of force, L·M·T⁻². Any unit with the same dimension —
newton, dyne, pound-force — can be converted into any other, because they share
a dimensional structure. This is what lets an application check a calculation
rather than merely store it.

One unit can measure more than one quantity, which is exactly where symbol-only
encodings break. The second measures both time and period; hertz and becquerel
both decompose to s⁻¹, yet one is a frequency and the other a radioactive
activity. UnitsML lets you tag the intended quantity, so the role of the value is
explicit:

```xml
<Value unitURL="#m" quantityURL="#q_length">1.83</Value>
<Value unitURL="#m" quantityURL="#q_wavelength">550</Value>
```

The `dimensionless` attribute covers entities with no dimension at all, such as
refractive index, strain, or Mach number.

### Prefixes, powers, and composite units

Most units in real data are not the seven base units; they are composites.
UnitsML decomposes any derived unit into root units with `RootUnits`, applying
prefixes and powers:

```xml
<Unit xml:id="N" dimensionURL="#dim_LMT-2">
  <UnitName>newton</UnitName>
  <UnitSymbol typeface="ASCII">N</UnitSymbol>
  <RootUnits>
    <EnumeratedRootUnit unit="meter" powerNumerator="1"/>
    <EnumeratedRootUnit unit="gram" prefix="k" powerNumerator="1"/>
    <EnumeratedRootUnit unit="second" powerNumerator="-2"/>
  </RootUnits>
</Unit>
```

The same mechanism covers square metres (`powerNumerator="2"`), reciprocal
seconds (`powerNumerator="-1"`), and fractional powers through
`powerDenominator`. A prefix is applied by reference rather than by minting a
new definition — `prefix="k"` on `gram` above is what makes the kilogram — and
the SI decimal prefixes and the binary prefixes are both in the `PrefixSet`.
For units outside the built-in enumeration,
`ExternalRootUnit` references any unit by URI, so a community can define its own
units without editing the schema.

Units that are counted rather than measured — electrons per second, particles
per cubic metre — are handled by `CountedItem`, a dimensionless entity that
combines with units without pretending to be one.

### Conversions

UnitsML carries conversion information with the unit. Most conversions are
linear and follow one equation:

**y = d + ((b / c) × (x + a))**

where `a` is `initialAddend`, `b` the `multiplicand`, `c` the `divisor`, and `d`
the `finalAddend`. Simple scaling (metres to kilometres) uses the multiplicand;
temperature conversions (°C to K) add a `finalAddend` of 273.15. For conversions
that are not linear, `SpecialConversionFrom` points at a description or an
external resource, and `WSDLConversionFrom` defers to a remote conversion
service.

### Designed to be incorporated

UnitsML is not a standalone document format, and that is a deliberate design
decision. You do not write "UnitsML documents"; you add UnitsML markup to your
own. There are four standard XML Schema mechanisms for doing it: **reference**
the schema through `xsi:schemaLocation` without modifying it, **import** its
types and elements, **include** its definitions directly, or **redefine** its
elements for your domain. See
[Incorporating UnitsML](/learn/incorporating-unitsml) for the trade-offs of
each.

The model is not limited to XML. The same information is expressed in JSON,
YAML, and other formats — the UnitsDB data files are YAML — and UnitsML supplies
the semantics while MathML supplies the presentation of a symbol.

## Writing a unit as an expression

Encoding a full `UnitSet` is right for a document, but it is heavy for a
developer who just needs to render or check `kg·m²·s⁻³·A⁻¹`. For that case there
is a compact ASCII syntax, `unitsml(...)`, which the
[unitsml-ruby](/software/unitsml-ruby) library parses:

```ruby
require 'unitsml'

formula = Unitsml.parse("unitsml(m/s^2)")

formula.to_mathml   # MathML representation
formula.to_latex    # LaTeX representation
formula.to_unicode  # Unicode text
formula.to_xml      # UnitsML XML
```

`Unitsml.parse` returns a `Formula`. The library resolves each component of the
expression against UnitsDB, looks up the correct symbol in each representation,
applies prefix and power transformations, and returns properly structured
output. Rendering the volt is one line:

```ruby
formula = Unitsml.parse("unitsml(kg*m^2*s^-3*A^-1)")
mathml = formula.to_mathml
```

Because UnitsDB stores each symbol in six formats — `unicode`, `html`, `latex`,
`mathml`, `ascii`, and `id` — the same expression can be rendered for a web
page, a scientific document, or a plain-text log without a second data source.

## UnitsDB: the referenced database

A model for defining units is only useful if somebody defines them. **UnitsDB**
is that database: a comprehensive collection of scientific units of measure,
originally developed at NIST, built from the BIPM SI Brochure, NIST SP 811, and
the ISO 80000 series. It is what an application consults instead of a private
code list.

The release this site is built against contains:

| Entity | Count | What it holds |
| --- | --- | --- |
| Units | @@unitsdb.units@@ | SI base units, SI derived units, and non-SI units |
| Quantities | @@unitsdb.quantities@@ | The measurable properties units express |
| Dimensions | @@unitsdb.dimensions@@ | Dimensional representations in the SI base quantities |
| Prefixes | @@unitsdb.prefixes@@ | SI decimal prefixes and binary prefixes |
| Scales | @@unitsdb.scales@@ | Measurement scale types |
| Unit systems | @@unitsdb.unit_systems@@ | SI base, SI-compatible, non-SI acceptable, and others |

Altogether that is @@unitsdb.total@@ entries. Of the units, @@unitsdb.units_root@@
are marked as root units — the atoms other units are built from — and
@@unitsdb.units_composite@@ decompose into simpler units. The two sets overlap:
an SI derived unit with a special name, such as the newton, is both a root unit
and a composite of metre, kilogram, and second. Of the quantities,
@@unitsdb.quantities_base@@ are base quantities and @@unitsdb.quantities_derived@@
are derived. The prefixes break down into @@unitsdb.prefixes_decimal@@ decimal
and @@unitsdb.prefixes_binary@@ binary prefixes.

Two details are worth pointing out, because they show why a database beats a
string.

First, the **unit systems** are not a single "SI or not" flag. UnitsDB
distinguishes SI base units, units compatible with SI, SI-derived units with and
without special names, non-SI units that are acceptable for use with SI,
non-SI units acceptable under NIST SP 811, and non-SI units that are not
acceptable at all. The litre is non-SI but acceptable; the inch is non-SI and
not. Recording that distinction once, in data, beats every consumer
rediscovering it.

Second, the **scales** record what kind of measurement a unit supports. A
continuous ratio scale has a true zero point and allows ratio comparisons; a
continuous interval scale has an arbitrary zero point, so differences are
meaningful but ratios are not. That is the formal reason 20 °C is not "twice as
warm" as 10 °C, recorded once in data instead of being rediscovered by each
application.

Every UnitsDB entry carries a mandatory organization-neutral UnitsML identifier
(`u:meter` for the metre), and most also carry the legacy NIST identifier
(`NISTu1`) for backward compatibility. Names are multilingual: English is the
primary language for every entry, French is provided for units and quantities
from the BIPM SI Digital Reference, and Japanese for the units added from the
CLDR corpus. Entries also carry cross-references to the wider unit
ecosystem: normative references to the BIPM SI Digital Framework, and
informative references to the BIPM SI Brochure, NIST SP 811, IEC/TS 62720 as
published in the IEC Common Data Dictionary, UCUM, QUDT, and other sources
for specialized units. Every unit carries at least one informative reference.
Those links are what let an application bridge between UnitsML and the unit
systems it already meets.

You can browse all of it interactively in the [UnitsDB browser](/unitsdb/), or
read the data directly at [www.unitsdb.org](https://www.unitsdb.org/).

## Who uses UnitsML

UnitsML is already the unit layer inside standards and products that have to
exchange measurements between organizations.

**Open Class 3D Exchange (OCX)** is the vessel-specific XML standard for
model-based class approval in shipbuilding. Every physical quantity in an OCX
document — lengths, masses, centres of gravity, panel thicknesses, tank volumes
— carries a unit reference defined by the UnitsML schema, so that a CAD exporter
and a classification society's calculation engine resolve the same measurement
to the same definition. Read [how OCX uses UnitsML](/adopters/ocx).

**The IEC Common Data Dictionary (CDD)** is the IEC's repository of
standardized product ontologies, quantities, and units, whose units are defined
by IEC/TS 62720, *Identification of units of measurement for computer-based
processing*. In that ecosystem ECLASS provides IRDIs (International Registration
Data Identifiers) based on UnitsML, in a one-to-one relationship
with the units published in the IEC CDD, so a unit referenced in an ECLASS
product description resolves to the same concept in the CDD and back. OPC UA
demonstrates the chain in practice by mapping IEC/TS 62720 units onto its own
`EUInformation` structure. Read [how IEC CDD uses UnitsML](/adopters/iec-cdd).

**AnIML**, the Analytical Information Markup Language developed by ASTM
Subcommittee E13.15, uses UnitsML for spectroscopy and chromatography data
exchange, and **Plurimath**, the math-typesetting library, supports UnitsML for
semantic unit rendering in scientific documents.

The project itself is supported by organizations across government, academia,
and industry — NIST, which originated it; CalConnect, which hosts its standards
work; Lawrence Berkeley National Laboratory; IBM; the Chemical Markup Language
community; OASIS, which hosted the earlier technical committee; BIPM in an
advisory role; and adopters such as IEC and the OCX Consortium. Ribose
contributes engineering support for UnitsML infrastructure, including the UnitsDB
Ruby implementations, schema tooling, and this website. The
[Supporters](/supporters) page records each contribution.

UnitsML has also been part of the international conversation about machine
readable units: during the development of the BIPM Digital SI programme, the
CIPM formally consulted owners of unit representation systems, and UnitsML was
one of the consulted projects, responding through CalConnect TC UNITS. The
[BIPM Digital SI evaluation](/bipm-evaluation) page publishes those responses.

## The software

Three repositories in the [UnitsML GitHub organization](https://github.com/unitsml)
cover the data and the two things you want to do with it.

**[unitsdb](/software/unitsdb)** is the database itself: YAML files for units,
quantities, dimensions, prefixes, scales, and unit systems, plus ISO 4217
currency codes, with schemas and validation. Conversion factors, symbols, and
names live here, so a correction lands in every consumer at once.

**[unitsdb-ruby](/software/unitsdb-ruby)** is the Ruby library for working with
that content. The gem ships the UnitsDB data bundled inside it, so there is no
separate data source to configure, and it exposes the whole database:

```ruby
require 'unitsdb'

db = Unitsdb.database

unit = db.get_by_id(id: "NISTu1")
units = db.find_by_symbol("m")
results = db.search(text: "meter")

db.unit_systems.each { |sys| puts sys.name }
```

**[unitsml-ruby](/software/unitsml-ruby)** is the library for unit expressions:
parse `unitsml(...)`, generate MathML, LaTeX, Unicode, or UnitsML XML, and get
dimensional analysis on the result. Install either one from RubyGems:

```bash
gem install unitsml   # UnitsML expressions
gem install unitsdb   # UnitsDB data
```

The data and the libraries are released under the licences stated in their own
repositories, which is also where issues and contributions go.

## Governance

UnitsML is a standard with a long history and a current home. Work began in 1998,
when Frank Olken and John McCarthy started encoding units in XML at Lawrence
Berkeley National Laboratory. NIST presented its "Units Markup Language" at the
Sixth Open Forum on Metadata Registries in 2003, and published 26 schema
revisions between 2006 and 2010, adding conversions, root-unit enumerations,
dimensions, and counted items. An OASIS Technical Committee formed in 2006 and
produced the Committee Specification Drafts, with UnitsML v1.0-csd04 approved in
2011; it completed its mandate in 2016.

Since 2022 the standards work has continued in **CalConnect TC UNITS**, which
maintains the UnitsML specification, oversees UnitsDB development, and pursues
international alignment with ISO, IEC, and BIPM towards a globally interoperable
"Digital SI". The schema namespace moved from `unitsml.nist.gov` to the
independent `schema.unitsml.org` domain as part of that transition. In 2025,
UnitsDB 1.0 and 2.0 were released with BIPM Digital SI Framework
cross-references.

Governance matters here for a practical reason: a unit database is only useful
if it is stable and corrected in public. A committee with a published process,
a versioned dataset, and a record of who changed what is what makes the
identifiers worth building on. The [History](/history) page has the full
timeline.

## Getting started

The entry point depends on what you are doing.

**If you design a markup language or a data format**, read
[Incorporating UnitsML](/learn/incorporating-unitsml) and pick one of the four
incorporation methods. You get ready-made markup for units, quantities, and
dimensions, and interoperability with every other format that did the same.

**If you write software**, install the `unitsml` and `unitsdb` gems, or process
UnitsML XML with the XML libraries you already use. Start from
[Get Started](/get-started) and the [UnitsML Guide](/learn/guide), which cover
namespace declaration, unit definition, validation with `xmllint` or JAXP, and
the trade-offs around identifiers, dimensions, and conversions.

**If you manage data**, look at what a self-describing dataset buys: values whose
units are stated rather than assumed, conversions that do not depend on the
original author's context, and validation that catches a mismatched unit before
it propagates into a published result.

**If you want to browse**, the [UnitsDB browser](/unitsdb/) lets you search by
name, symbol, or identifier and follow the cross-links between a unit, its
dimension, its quantity, and its system. The schema documentation is at
[schema.unitsml.org](https://schema.unitsml.org).

To take part, join [CalConnect TC UNITS](https://www.calconnect.org/about/technical-committees/tc-units/)
or open an issue in the [UnitsML GitHub organization](https://github.com/unitsml).
The [FAQ](/about#frequently-asked-questions) answers the common questions, and
[What is UnitsML?](/learn/what-is-unitsml) is the best single page to send to a
colleague.

Adoption is optional, and incremental: reference UnitsML definitions in a new
format, add UnitsML elements to an existing schema, then let UnitsDB and the
conversion tooling do the checking. A unit that can be resolved by a machine is a
unit that survives the trip.
