import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import logoMark from '@/assets/brand/logo-mark.webp'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { focusQuickCapture } from '@/features/captures/lib/focus-quick-capture'
import { cn } from '@/lib/utils'
import { AccountMenu } from './AccountMenu'
import { isInSection, navGroups, navItems } from './navigation'
import { NotificationsMenu } from './NotificationsMenu'
import { SearchDialog } from './SearchDialog'
import { useIsNoteOpen, useIsWriting } from './use-is-writing'

export function Topbar() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const isWriting = useIsWriting()
  const isNoteOpen = useIsNoteOpen()

  const current = navItems.find((item) => isInSection(item.to, pathname))
  const group = navGroups.find((g) =>
    g.items.some((i) => isInSection(i.to, pathname)),
  )

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-14 items-center gap-1 border-b bg-background/90 px-2 backdrop-blur-md md:gap-2 md:px-4',
        // An open note has its own header on phones
        isNoteOpen && 'max-md:hidden',
      )}
    >
      <SidebarTrigger
        aria-label={t('nav.toggle')}
        className="size-9 text-muted-foreground"
      />
      {/* On phones the sidebar is hidden, so the brand moves here */}
      <Link
        to="/"
        className="flex items-center gap-2 rounded-full font-heading text-base font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        <img src={logoMark} alt="" className="size-7 dark:brightness-160" />
        {t('app.name')}
      </Link>
      {current ? (
        <Breadcrumb aria-label={t('nav.breadcrumb')} className="max-md:hidden">
          <BreadcrumbList className="text-xs">
            {group ? (
              <>
                <BreadcrumbItem>{t(group.labelKey)}</BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
              </>
            ) : null}
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold">
                {t(current.labelKey)}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}
      <div className="ms-auto flex items-center gap-0.5 md:gap-1.5">
        <SearchDialog />
        {/* Not on phones: there the bar itself is always in reach */}
        {!isWriting && (
          <Button onClick={focusQuickCapture} className="h-8 max-md:hidden">
            <Plus aria-hidden="true" data-icon="inline-start" />
            {t('capture.label')}
          </Button>
        )}
        <NotificationsMenu />
        <AccountMenu />
      </div>
    </header>
  )
}
