import {
  BookOpen,
  ChartColumn,
  House,
  Inbox,
  MessageCircle,
  RotateCcw,
  Settings,
} from 'lucide-react'

// One source of truth for the sidebar and the topbar
export const navGroups = [
  {
    labelKey: 'nav.groups.workspace',
    items: [
      { to: '/', labelKey: 'nav.home', icon: House },
      { to: '/inbox', labelKey: 'nav.inbox', icon: Inbox },
      { to: '/knowledge', labelKey: 'nav.knowledge', icon: BookOpen },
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
