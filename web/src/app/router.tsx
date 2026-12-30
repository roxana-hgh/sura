import { createBrowserRouter } from 'react-router'
import { SplashScreen } from '@/components/common/SplashScreen'
import { GuestOnly } from '@/features/auth/components/GuestOnly'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { ErrorPage } from '@/layouts/ErrorPage'
import { NotFoundPage } from '@/layouts/NotFoundPage'

// Every layout and page is its own file in the build, and the browser loads it
// when the user first goes there. Never import a page directly here: that would
// put it, and all its packages, into the first download again.
export const router = createBrowserRouter([
  {
    // While the first page loads
    HydrateFallback: SplashScreen,
    // When a layout cannot be loaded
    ErrorBoundary: ErrorPage,
    children: [
      {
        Component: GuestOnly,
        children: [
          {
            lazy: async () => ({
              Component: (await import('@/layouts/AuthLayout')).AuthLayout,
            }),
            children: [
              {
                path: '/login',
                lazy: async () => ({
                  Component: (await import('@/features/auth/pages/LoginPage'))
                    .LoginPage,
                }),
              },
              {
                path: '/register',
                lazy: async () => ({
                  Component: (
                    await import('@/features/auth/pages/RegisterPage')
                  ).RegisterPage,
                }),
              },
            ],
          },
        ],
      },
      {
        Component: RequireAuth,
        children: [
          {
            lazy: async () => ({
              Component: (await import('@/layouts/AppShell')).AppShell,
            }),
            children: [
              {
                // When a page fails, the sidebar and header stay
                ErrorBoundary: ErrorPage,
                children: [
                  {
                    path: '/',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/home/pages/HomePage')
                      ).HomePage,
                    }),
                  },
                  {
                    path: '/inbox',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/captures/pages/InboxPage')
                      ).InboxPage,
                    }),
                  },
                  {
                    path: '/knowledge',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/knowledge/pages/KnowledgePage')
                      ).KnowledgePage,
                    }),
                  },
                  {
                    path: '/grammar',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/grammar/pages/GrammarPage')
                      ).GrammarPage,
                    }),
                  },
                  {
                    path: '/grammar/:topicId',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/grammar/pages/GrammarTopicPage')
                      ).GrammarTopicPage,
                    }),
                  },
                  {
                    path: '/grammar/new',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/grammar/pages/NewTopicPage')
                      ).NewTopicPage,
                    }),
                  },
                  {
                    path: '/grammar/:topicId/edit',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/grammar/pages/EditTopicPage')
                      ).EditTopicPage,
                    }),
                  },
                  {
                    path: '/notes',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/notes/pages/NotesPage')
                      ).NotesPage,
                    }),
                  },
                  {
                    path: '/notes/:noteId',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/notes/pages/NotePage')
                      ).NotePage,
                    }),
                  },
                  {
                    path: '/companion',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/companion/pages/CompanionPage')
                      ).CompanionPage,
                    }),
                  },
                  {
                    path: '/review',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/review/pages/ReviewPage')
                      ).ReviewPage,
                    }),
                  },
                  {
                    path: '/insights',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/insights/pages/InsightsPage')
                      ).InsightsPage,
                    }),
                  },
                  {
                    path: '/settings',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/settings/pages/SettingsPage')
                      ).SettingsPage,
                    }),
                  },
                  { path: '*', Component: NotFoundPage },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])
