import type { CSSProperties } from 'react'
import { Outlet } from 'react-router'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { QuickCaptureBar } from '@/features/captures/components/QuickCaptureBar'
import { AppSidebar } from './AppSidebar'
import { Topbar } from './Topbar'

// The shadcn sidebar writes this cookie; reading it keeps the choice on reload
const startsOpen = !document.cookie.includes('sidebar_state=false')

export function AppShell() {
  return (
    <TooltipProvider>
      <SidebarProvider
        defaultOpen={startsOpen}
        style={{ '--sidebar-width': '15rem' } as CSSProperties}
      >
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <Topbar />
          <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-3 md:px-8 md:py-6">
            <Outlet />
          </div>
          <QuickCaptureBar />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
