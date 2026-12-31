import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import logoMark from '@/assets/brand/logo-mark.webp'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { useCaptures } from '@/features/captures/hooks/use-captures'
import { useDueCards } from '@/features/review/hooks/use-reviews'
import {
  isInSection,
  navGroups,
  settingsItem,
  type NavItem,
} from './navigation'

type NavLinkItemProps = NavItem & { count?: number }

function NavLinkItem({ to, labelKey, icon: Icon, count }: NavLinkItemProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const isActive = isInSection(to, pathname)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={t(labelKey)}
        className="group/link h-10 rounded-full md:h-8 text-muted-foreground active:scale-[0.98] data-active:font-semibold"
        render={
          <Link
            to={to}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => setOpenMobile(false)}
          />
        }
      >
        <Icon
          aria-hidden="true"
          className="group-data-active/link:text-accent-foreground"
        />
        <span>{t(labelKey)}</span>
      </SidebarMenuButton>
      {count ? (
        <SidebarMenuBadge className="top-2.5! end-2 md:top-1.5! rounded-full bg-muted px-1.5 text-muted-foreground peer-data-active/menu-button:bg-card">
          {count}
        </SidebarMenuBadge>
      ) : null}
    </SidebarMenuItem>
  )
}

export function AppSidebar() {
  const { t, i18n } = useTranslation()
  const counts: Record<string, number | undefined> = {
    '/inbox': useCaptures().data?.length,
    '/review': useDueCards().data?.length,
  }

  return (
    <Sidebar collapsible="icon" side={i18n.dir() === 'rtl' ? 'right' : 'left'}>
      <SidebarHeader className="h-14 flex-row items-center border-b border-sidebar-border">
        <img
          src={logoMark}
          alt=""
          className="size-8 shrink-0 dark:brightness-160"
        />
        <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
          <p className="truncate font-heading text-base leading-tight font-bold tracking-tight">
            {t('app.name')}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {t('app.descriptor')}
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent role="navigation" aria-label={t('nav.label')}>
        {navGroups.map((group) => (
          <SidebarGroup key={group.labelKey}>
            <SidebarGroupLabel className="uppercase tracking-wide text-muted-foreground">
              {t(group.labelKey)}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => (
                  <NavLinkItem
                    key={item.to}
                    {...item}
                    count={counts[item.to]}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <NavLinkItem {...settingsItem} />
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail aria-label={t('nav.toggle')} title={t('nav.toggle')} />
    </Sidebar>
  )
}
