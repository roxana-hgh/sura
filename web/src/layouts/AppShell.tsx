import type { CSSProperties } from 'react'
import { Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { QuickCaptureBar } from '@/features/captures/components/QuickCaptureBar'
import { AppSidebar } from './AppSidebar'
import { Topbar } from './Topbar'
import { useIsWriting } from './use-is-writing'

// The shadcn sidebar writes this cookie; reading it keeps the choice on reload
const startsOpen = !document.cookie.includes('sidebar_state=false')

export function AppShell() {
  const isWriting = useIsWriting()
  const isLoading = useNavigation().state === 'loading'

  return (
    <TooltipProvider>
      {/* A new page starts at the top, and going back returns to the old place */}
      <ScrollRestoration />
      <SidebarProvider
        defaultOpen={startsOpen}
        style={{ '--sidebar-width': '15rem' } as CSSProperties}
      >
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <Topbar />
          {/* The old page stays until the next one is loaded. It fades only when
              that is slow */}
          <div
            aria-busy={isLoading}
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-3 transition-opacity aria-busy:opacity-50 aria-busy:delay-300 md:px-8 md:py-6"
          >
            <Outlet />
          </div>
          {/* Writing needs the whole screen. Hidden, not removed: it keeps a draft */}
          <div className={isWriting ? 'hidden' : 'contents'}>
            <QuickCaptureBar />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
