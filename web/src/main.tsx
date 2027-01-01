import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router/dom'
import { router } from '@/app/router'
import { listenForInstallPrompt } from '@/features/install/lib/install-prompt'
import { queryClient } from '@/lib/query-client'
import { registerServiceWorker } from '@/lib/service-worker'
import './index.css'
import './i18n'

listenForInstallPrompt()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)

registerServiceWorker()
