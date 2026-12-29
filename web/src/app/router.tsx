import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/layouts/AppShell'
import { CompanionPage } from '@/features/companion/pages/CompanionPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { InboxPage } from '@/features/captures/pages/InboxPage'
import { InsightsPage } from '@/features/insights/pages/InsightsPage'
import { KnowledgePage } from '@/features/knowledge/pages/KnowledgePage'
import { NotFoundPage } from '@/layouts/NotFoundPage'
import { ReviewPage } from '@/features/review/pages/ReviewPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'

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
