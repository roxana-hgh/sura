import {
  BookOpen,
  ChartColumn,
  House,
  Inbox,
  MessageCircle,
  NotebookPen,
  RotateCcw,
  Settings,
  SpellCheck,
} from 'lucide-react'

// One source of truth for the sidebar and the topbar
export const navGroups = [
  {
    labelKey: 'nav.groups.workspace',
    items: [
      { to: '/', labelKey: 'nav.home', icon: House },
      { to: '/inbox', labelKey: 'nav.inbox', icon: Inbox },
      { to: '/knowledge', labelKey: 'nav.knowledge', icon: BookOpen },
      { to: '/grammar', labelKey: 'nav.grammar', icon: SpellCheck },
      { to: '/notes', labelKey: 'nav.notes', icon: NotebookPen },
      { to: '/companion', labelKey: 'nav.companion', icon: MessageCircle },
    ],
  },
  {
    labelKey: 'nav.groups.learn',
    items: [
      { to: '/review', labelKey: 'nav.review', icon: RotateCcw },
      { to: '/insights', labelKey: 'nav.insights', icon: ChartColumn },
    ],
  },
] as const

export const settingsItem = {
  to: '/settings',
  labelKey: 'nav.settings',
  icon: Settings,
} as const

export type NavItem =
  (typeof navGroups)[number]['items'][number] | typeof settingsItem

export const navItems: NavItem[] = [
  ...navGroups.flatMap<NavItem>((group) => group.items),
  settingsItem,
]

/** Also true for the pages inside a section, such as /notes/123 */
export function isInSection(to: string, pathname: string) {
  return pathname === to || (to !== '/' && pathname.startsWith(`${to}/`))
}
