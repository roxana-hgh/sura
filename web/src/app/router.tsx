import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/layouts/AppShell'
import { CompanionPage } from '@/pages/CompanionPage'
import { HomePage } from '@/pages/HomePage'
import { InboxPage } from '@/pages/InboxPage'
import { InsightsPage } from '@/pages/InsightsPage'
import { KnowledgePage } from '@/pages/KnowledgePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ReviewPage } from '@/pages/ReviewPage'
import { SettingsPage } from '@/pages/SettingsPage'

export const router = createBrowserRouter([
  {
    Component: AppShell,
    children: [
      { path: '/', Component: HomePage },
      { path: '/inbox', Component: InboxPage },
      { path: '/knowledge', Component: KnowledgePage },
      { path: '/companion', Component: CompanionPage },
      { path: '/review', Component: ReviewPage },
      { path: '/insights', Component: InsightsPage },
      { path: '/settings', Component: SettingsPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
])
