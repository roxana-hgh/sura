import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { isMissing } from '@/lib/api'

type Props = {
  /** Without an error, it is still loading */
  error: unknown
  onRetry: () => void
}

/** Takes the place of a topic or its form until the data is here */
export function TopicFallback({ error, onRetry }: Props) {
  const { t } = useTranslation()

  if (error) {
    const missing = isMissing(error)
    return (
      <div role="alert" className="px-5 py-24 text-center">
        <h1 className="mb-5 font-heading text-2xl font-semibold tracking-tight text-balance">
          {t(missing ? 'grammar.missing' : 'grammar.openFailed')}
        </h1>
        {missing ? (
          <Button
            size="lg"
            nativeButton={false}
            render={<Link to="/grammar" />}
          >
            {t('grammar.backToAll')}
          </Button>
        ) : (
          <Button size="lg" onClick={onRetry}>
            {t('common.retry')}
          </Button>
        )}
      </div>
    )
  }

  return (
    <div
      role="status"
      className="mx-auto max-w-3xl animate-in delay-300 duration-300 fill-mode-both fade-in-0"
    >
      <span className="sr-only">{t('common.loading')}</span>
      <Skeleton className="mt-12 h-96 rounded-2xl" />
    </div>
  )
}
