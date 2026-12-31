---
title: "Mapping the IEC Common Data Dictionary to UnitsDB"
date: 2026-12-31
authors:
  - UnitsML Team
description: A comparison of all 2077 IEC 62720 units in the IEC CDD with UnitsDB — 347 mapped units, 39 newly imported named units, and the data issues we found along the way.
---

# Mapping the IEC Common Data Dictionary to UnitsDB

The IEC Common Data Dictionary (CDD) is the IEC's central repository of
product properties, quantities, and units. Its units are defined by
**IEC/TS 62720**, *Identification of units of measurement for computer-based
processing*, which gives each unit a stable IRDI and publishes its definition
and conversion information — including a UnitsML payload for the SI digital
framework targets.

We recently compared every unit in the IEC CDD with [UnitsDB](/software/unitsdb),
the authoritative register behind UnitsML. We are grateful to
[Gernot Rossi](https://www.iec.ch/dyn/www/f?p=103:29:708999956889360::::FSP_ORG_ID,FSP_LANG_ID:1345,25),
Secretary of IEC/SC 3D, for sharing the IEC CDD unit export and for the
committee's work on IEC 62720. This post reports what the comparison found,
the 39 named units we imported into UnitsDB, and the small number of IEC CDD
records whose values or definitions need a closer look.

## What we compared

The IEC CDD export contains **2559 entities**, of which **2077** carry a
`Float64ConversionFrom` conversion to an SI digital framework target. Each
record's UnitsML payload specifies a `multiplicand`, a `divisor`, optional
`initialAddend` and `finalAddend` values, an `exact` flag, and a target unit
URI such as `metre2.kilogram.second-2`.

For each CDD unit mapped to a UnitsDB unit we compared:

- the conversion factor and offset derived from the `Float64ConversionFrom`
  attributes;
- the dimension vector implied by the SI target; and
- the root-unit decomposition and `canonical_conversion` stored in UnitsDB.

The verification is reproducible: `scripts/import_iec62720.rb` in the UnitsDB
repository parses the CDD export, checks every mapped unit, and regenerates the
coverage report. It fails on malformed, duplicate, or missing IRDIs and on any
unexplained dimension, factor, or offset mismatch.

## Where the two registers stand today

UnitsDB v2.2.12 contains **487 units**, of which **347 carry an IEC 62720
IRDI** (and 140 have no CDD counterpart — chiefly atomic and natural units,
historical and regional units, and cooking measures).

| Mapping / conversion check | Count |
|---|---:|
| CDD entities with an SI conversion | 2077 |
| UnitsDB units mapped to an IEC 62720 IRDI | 347 |
| UnitsDB units without an IEC CDD mapping | 140 |
| Mapping conversions: agreed with CDD | 315 |
| Mappings where UnitsDB is more precise than CDD's 6–7 digits (`cdd_rounded`) | 17 |
| Logarithmic level units (neper, neper per second) | 2 |
| Mapped units whose CDD record has no linear SI conversion | 12 |
| Mapped unit with no UnitsDB linear conversion (decade) | 1 |
| Dimension, factor, or offset mismatches | 0 |

Of the 2077 CDD units that carry an SI conversion, 335 are now represented in
UnitsDB. The remaining 1742 are deliberately covered by UnitsML composition
rather than by separate unit records: **1457 compound units** (such as metre
per second or kilogram per cubic metre), **57 powers and reciprocals** (cm²,
cubic mile, s⁻¹), **214 prefixed forms** (kilometre, microfarad, kibibyte),
and **14 named units** excluded for the reasons described below.

## The 39 named units added to UnitsDB

These units are now in UnitsDB v2.2.12 with their IEC 62720 identifiers and
their `Float64ConversionFrom` conversions imported as such. All are linear
ratio scalings (no offset); factors are shown exactly as derived from the CDD
multiplicand/divisor values, with root units from the SI digital framework
target.

| CDD code | Unit name | Symbol | UnitsDB id | Factor | Root units | Quantity |
|---|---|---|---|---|---|---:|
| UAA329 | barrel (US liquid) | `bbl (US liq.)` | `us_liquid_barrel` | `0.119240471196` | m^3 | volume |
| UAA344 | bushel (UK) | `bu (UK)` | `uk_bushel` | `0.03636872` | m^3 | volume |
| UAA360 | calorie (mean) | `cal` | `mean_calorie` | `4.19002` | m^2·kg·s^-2 | energy |
| UAA372 | chain (international) | `ch` | `international_chain` | `20.1168` | m | length |
| UAA374 | clo | `clo` | `clo` | `0.155` | kg^-1·s^3·K | thermal_insulance |
| UAA880 | month | `mo` | `month` | `2592000` | s | time |
| UAA926 | ounce (avoirdupois)-force | `ozf` | `ounce_force` | `0.2780139` | m·kg·s^-2 | force |
| UAA939 | peck (UK) | `pk (UK)` | `uk_peck` | `0.00909218` | m^3 | volume |
| UAB011 | freight ton | `ton (freight)` | `freight_ton` | `1.13267386368` | m^3 | volume |
| UAB025 | common year | `y (365 days)` | `common_year` | `31536000` | s | time |
| UAB117 | barrel (US dry) | `bbl (US dry)` | `us_dry_barrel` | `0.115628198985075` | m^3 | volume |
| UAB118 | gallon (US dry) | `gal (US dry)` | `us_dry_gallon` | `0.00440488377086` | m^3 | volume |
| UAB139 | calorie (15 °C) | `cal₁₅` | `calorie_15c` | `4.1858` | m^2·kg·s^-2 | energy |
| UAB200 | mho | `mho` | `mho` | `1` | m^-2·kg^-1·s^3·A^2 | electric_conductance |
| UAB202 | quarter (UK) | `qr (UK)` | `uk_quarter` | `12.70058636` | kg | mass |
| UAB204 | furlong (international) | `fur` | `international_furlong` | `201.168` | m | length |
| UAB214 | unit pole | `unit pole` | `unit_pole` | `0.0000001256637` | m^2·kg·s^-2·A^-1 | magnetic_flux |
| UAB219 | calorie (20 °C) | `cal₂₀` | `calorie_20c` | `4.1819` | m^2·kg·s^-2 | energy |
| UAB221 | quad | `quad` | `quad` | `1055056000000000000` | m^2·kg·s^-2 | energy |
| UAB234 | ton, assay (US) | `AT` | `us_assay_ton` | `0.02916667` | kg | mass |
| UAB289 | cord | `cord` | `cord` | `3.624556363776` | m^3 | volume |
| UAB291 | ton, register | `RT` | `register_ton` | `2.8316846592` | m^3 | volume |
| UAB294 | perm (0 °C) | `perm (0 °C)` | `perm_0c` | `0.0000000000572135` | m^-1·s | vapor_permeability |
| UAB295 | perm (23 °C) | `perm (23 °C)` | `perm_23c` | `0.0000000000574525` | m^-1·s | vapor_permeability |
| UAB296 | langley | `Ly` | `langley` | `41840` | kg·s^-2 | radiant_exposure |
| UAB341 | octet | `o` | `octet` | `8` | 1 | storage_capacity |
| UAB362 | conventional metre of water | `mH₂O` | `metre_water` | `9806.65` | m^-1·kg·s^-2 | pressure |
| UAB371 | dioptre | `dpt` | `dioptre` | `1` | m^-1 | optical_power |
| UAB377 | French gauge | `Fg` | `french_gauge` | `1/3000` | m | length |
| UAB379 | big point | `bp` | `big_point` | `10541/3000000` | m | length |
| UAB382 | Charrière gauge | `Ch` | `charriere_gauge` | `1/3000` | m | length |
| UAB387 | pfund | `pfd` | `pfund` | `0.5` | kg | mass |
| UAB439 | Hefner-Kerze | `HK` | `hefner_kerze` | `0.903` | cd | luminous_intensity |
| UAB440 | international candle | `IK` | `international_candle` | `1.019` | cd | luminous_intensity |
| UAB598 | Momme (pearl) | `momme (pearl)` | `momme_pearl` | `0.00375` | kg | mass |
| UAB599 | Momme (textile) | `momme (textile)` | `momme_textile` | `0.00434` | m^-2·kg | surface_density |
| UAB600 | enzyme unit | `U` | `enzyme_unit` | `1/60000000` | s^-1·mol | catalytic_activity |
| UAD948 | acre-foot (international) | `acre-ft` | `international_acre_foot` | `1233.48183754752` | m^3 | volume |
| UAE135 | metre of mercury | `mHg` | `metre_mercury` | `133322.4` | m^-1·kg·s^-2 | pressure |

Alongside the units, the import added two dimensions — `d:thermal_insulance`
(M⁻¹ΘT³, for `clo`) and `d:vapor_permeability` (L⁻¹T, for `perm`) — and four
quantities: `q:thermal_insulance`, `q:vapor_permeability`,
`q:radiant_exposure` (sharing the surface-tension vector, M·T⁻², for
`langley`) and `q:optical_power` (sharing the wavenumber vector, L⁻¹, for
`dioptre`).

## What we excluded, and why

**Prefixed, compound, and powered forms.** The 214 prefixed forms, 57 powers
and reciprocals, and 1457 compound units are representable in UnitsML by
prefixes, exponents, and products of units. Storing every combination as a
separate register entry would duplicate data that the model already composes.

**Fourteen named units with issues or duplicates.** Five CDD records have data
problems that are tracked in the IEC CDD issue list (see below). Others were
not imported because they duplicate an existing UnitsDB unit under another
name (Gunter's chain, Pferdestaerke, zoll), because they are dimensionless
conventions rather than linear physical units (Mach number, SPF, spin quantum
number, cycles, pixel, natural unit of information, percent volume), or
because their conversion depends on reference conditions that the recorded
factor does not carry (standard cubic foot, standard cubic metre, normalised
cubic metre, and their derived units).

## What the comparison caught on our side

The audit was not one-sided. Before adding the missing units we corrected
several UnitsDB problems found by the same cross-check (released in v2.2.11):

- `ch` was mapped to IEC 62720's international chain (20.1168 m), while
  UnitsDB's `ch` is the US survey chain (79200/3937 m). The mapping was
  removed and the international chain imported separately as
  `international_chain`.
- `ac*ft` (US survey acre-foot) referenced the international foot `NISTu78`
  instead of the US survey foot `NISTu315` in its root units.
- Compound units `J*mol^-1*K^-1`, `W*m^-1*K^-1`, `W*m^-2*K^-1` and `Np*s^-1`
  had incomplete root-unit decompositions, and `lx` referenced candela per
  second squared instead of candela per square metre.
- 51 existing units already had obvious CDD counterparts and were missing
  their IEC 62720 identifiers; those were added, and the coverage report is
  now a runnable verification rather than a static snapshot.

## Data issues reported to IEC/SC 3D

The comparison also surfaced a small number of inconsistencies inside IEC CDD
records. We keep the running list in a public GitHub issue so IEC/SC 3D and
its personnel can track them:
**[unitsml/unitsdb#199 — IEC CDD / IEC 62720 data issues found in the UnitsDB
mapping audit](https://github.com/unitsml/unitsdb/issues/199)**.

At the time of writing it records five confirmed data defects:

- **`UAB606` pica:** the SI-target conversion is 1000× too small
  (4.233… × 10⁻⁶ m per pica) compared with the same record's CDD target to
  `UAA726` (metre) of `0.0254 / 6` m and its own note "1 pica = 1/6 inch =
  approx. 4.23 mm".
- **`UAB180` dram (US):** the mass factor `0.001771745` kg differs from the
  exact 1/256 pound value, `0.0017718451953125` kg.
- **`UAD931` thousands of circular mil (kcmil):** the conversion is 10⁶× too
  small (`5.06707479…E-13` m² instead of `5.06707479…E-7` m²), and the
  definition says "0.0254 mm" where one inch is 25.4 mm.
- **`UAA880` month:** the definition says 2 629 800 s (one twelfth of a
  365.25-day year), but both conversions give `2.592E+6` s (30 days),
  matching the standard 30-day month (NIST SP 811: month (30 days) =
  2.592 000 × 10⁶ s). The definition text is the likely error.
- **`UAB029` tropical year:** the definition says 31 556 952 s (365.2425
  days) while both conversions give 31 556 926.08 s (365.2422 days).

The issue also records two modelling questions — whether reference-condition
volumes (`standard`/`normalised` cubic metre and foot) are meant to convert
to plain m³ without carrying their conditions, and how dimensionless convention
entries such as percent volume should be related to dimensionless units — plus
the exact IRDI, payload, and expected values for every case.

## Try it yourself

- Browse the updated register at [unitsdb.org](https://www.unitsdb.org/) —
  all 487 units, 347 with IEC 62720 identifiers.
- Download [UnitsDB v2.2.12](https://github.com/unitsml/unitsdb/releases/tag/v2.2.12)
  or read the [IEC 62720 coverage report](https://github.com/unitsml/unitsdb/blob/main/reports/iec-62720/coverage.md).
- Follow the mapping code and data issues in
  [unitsml/unitsdb#198](https://github.com/unitsml/unitsdb/pull/198) and
  [unitsml/unitsdb#199](https://github.com/unitsml/unitsdb/issues/199).
- See [how IEC CDD uses UnitsML](/adopters/iec-cdd) for the background on
  IEC/TS 62720 and the IEC Common Data Dictionary.

If you maintain a units register or a standards vocabulary and would like to
compare coverage against UnitsDB, the verification script and report are in
the repository; issues and corrections are welcome on
[GitHub](https://github.com/unitsml/unitsdb).
