export interface Project {
  name: string
  version: string
  description: string
  github: string
  docs?: string
  browse?: string
  page?: string
  registry?: string
  icon: string
  category: string
}

export const projects: Project[] = [
  {
    name: 'unitsml-ruby',
    version: '',
    description: 'Library to work with UnitsML in Ruby — parse unit expressions, convert quantities, render UnitsML XML, MathML, LaTeX, AsciiMath, HTML and Unicode, and handle dimensional analysis.',
    github: 'https://github.com/unitsml/unitsml-ruby',
    page: '/software/unitsml-ruby',
    registry: 'RubyGems',
    icon: '💎',
    category: 'Library'
  },
  {
    name: 'unitsdb-ruby',
    version: '',
    description: 'A Ruby library for accessing and manipulating UnitsDB content — ships with bundled YAML data files.',
    github: 'https://github.com/unitsml/unitsdb-ruby',
    page: '/software/unitsdb-ruby',
    registry: 'RubyGems',
    icon: '💎',
    category: 'Library'
  },
  {
    name: 'unitsml',
    version: '',
    description: 'TypeScript runtime for UnitsML — parse, convert and render unit expressions, with equivalency, logarithmic levels, UCUM, conversion definitions, localization, the CLI and the MCP server.',
    github: 'https://github.com/unitsml/unitsml-ts',
    page: '/software/unitsml-ts',
    registry: 'npm',
    icon: '🟦',
    category: 'Library'
  },
  {
    name: 'unitsdb',
    version: '',
    description: 'A TypeScript library for accessing and manipulating UnitsDB content — ships with a typed, source-pinned dataset.',
    github: 'https://github.com/unitsml/unitsdb-ts',
    page: '/software/unitsdb-ts',
    registry: 'npm',
    icon: '🟦',
    category: 'Library'
  },
  {
    name: 'asciiunits',
    version: '',
    description: 'TypeScript runtime for the AsciiUnits PARG artifact — parses UnitsML AsciiUnits expressions on Node, browsers and Workers.',
    github: 'https://github.com/unitsml/asciiunits-ts',
    registry: 'npm',
    icon: '🟦',
    category: 'Parser'
  },
  {
    name: 'unitsml',
    version: '',
    description: 'Python runtime for UnitsML — exact conversions through the native Rust engine, with equivalency, logarithmic levels, UCUM, renderers, conversion definitions and localized names.',
    github: 'https://github.com/unitsml/unitsml-py',
    page: '/software/unitsml-py',
    registry: 'PyPI',
    icon: '🐍',
    category: 'Library'
  },
  {
    name: 'unitsdb',
    version: '',
    description: 'A Python library for accessing UnitsDB content — embeds a source-pinned dataset and lookup tables.',
    github: 'https://github.com/unitsml/unitsdb-py',
    page: '/software/unitsdb-py',
    registry: 'PyPI',
    icon: '🐍',
    category: 'Library'
  },
  {
    name: 'asciiunits',
    version: '',
    description: 'Native structural parser for edition-2 AsciiUnits expressions, with a compiled PyO3 extension.',
    github: 'https://github.com/unitsml/asciiunits-py',
    registry: 'PyPI',
    icon: '🐍',
    category: 'Parser'
  },
  {
    name: 'unitsml-rs',
    version: '',
    description: 'Exact UnitsML quantity algebra in Rust — conversions, equivalency, logarithmic levels, UCUM, renderers, conversion definitions, localization, the CLI and a C/JSON ABI.',
    github: 'https://github.com/unitsml/unitsml-rs',
    page: '/software/unitsml-rs',
    registry: 'crates.io',
    icon: '🦀',
    category: 'Library'
  },
  {
    name: 'unitsdb-rs',
    version: '',
    description: 'A Rust library for accessing UnitsDB content — embeds the source-pinned dataset and lookup tables.',
    github: 'https://github.com/unitsml/unitsdb-rs',
    page: '/software/unitsdb-rs',
    registry: 'crates.io',
    icon: '🦀',
    category: 'Library'
  }
]
