import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { dueItems } from '@/mocks/home'

type Props = { className?: string }

export function DueItems({ className }: Props) {
  const { t } = useTranslation()

  return (
    <Panel title={t('home.due.title')} className={className}>
      <ul className="flex flex-wrap gap-2 @4xl:gap-3">
        {dueItems.map((item) => (
          <li
            key={item}
            lang="en"
            className="rounded-full bg-accent px-4 py-2 text-base font-medium text-accent-foreground @4xl:px-5 @4xl:py-2.5 @4xl:text-lg"
          >
            {item}
          </li>
        ))}
      </ul>
    </Panel>
  )
}
