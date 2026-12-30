export interface SoftwareNavItem {
  text: string
  link: string
}

export const softwareSidebarItems: SoftwareNavItem[] = [
  { text: 'Overview', link: '/software' },
  { text: 'unitsdb-ruby', link: '/software/unitsdb-ruby' },
  { text: 'unitsml-ruby', link: '/software/unitsml-ruby' },
  { text: 'unitsml-ts', link: '/software/unitsml-ts' },
  { text: 'unitsdb-ts', link: '/software/unitsdb-ts' },
  { text: 'unitsml-py', link: '/software/unitsml-py' },
  { text: 'unitsdb-py', link: '/software/unitsdb-py' },
  { text: 'unitsml-rs', link: '/software/unitsml-rs' },
  { text: 'unitsdb-rs', link: '/software/unitsdb-rs' },
  { text: 'CLI, MCP & capabilities', link: '/software/tools-and-capabilities' },
]
