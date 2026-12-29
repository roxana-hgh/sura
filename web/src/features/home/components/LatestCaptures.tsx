import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Panel } from '@/components/common/Panel'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { latestCaptures } from '@/mocks/home'

type Props = { className?: string }

export function LatestCaptures({ className }: Props) {
  const { t } = useTranslation()

  return (
    <Panel
      title={t('home.latest.title')}
      className={className}
      action={
        <Link
          to="/inbox"
          className={buttonVariants({
            variant: 'ghost',
            className: '-my-2 -me-4 text-muted-foreground max-md:h-11',
          })}
        >
          {t('home.latest.open')}
        </Link>
      }
    >
      <ul className="divide-y">
        {latestCaptures.map(({ id, text, status }) => (
          <li
            key={id}
            className="py-2.25 last:pb-0 @2xl:flex @2xl:items-center @2xl:justify-between @2xl:gap-6"
          >
            <p lang="en" className="truncate text-sm">
              {text}
            </p>
            <p
              className={cn(
                'mt-0.5 shrink-0 text-xs text-muted-foreground @2xl:mt-0',
                status === 'failed' && 'font-medium text-highlight',
              )}
            >
              {t(`captureStatus.${status}`)}
            </p>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
