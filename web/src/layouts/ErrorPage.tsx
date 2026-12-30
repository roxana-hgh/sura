import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/**
 * Shown when a page cannot be loaded or crashes. Reloading also helps after a
 * new release, when the page files of the old one are gone.
 */
export function ErrorPage() {
  const { t } = useTranslation()

  return (
    <div role="alert" className="px-5 py-24 text-center">
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance">
        {t('pages.error.title')}
      </h1>
      <p className="mt-2 mb-5 text-sm text-pretty text-muted-foreground">
        {t('pages.error.description')}
      </p>
      <Button size="lg" onClick={() => window.location.reload()}>
        {t('pages.error.reload')}
      </Button>
    </div>
  )
}
