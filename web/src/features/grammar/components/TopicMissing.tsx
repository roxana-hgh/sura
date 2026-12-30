import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

/** For an address with the id of no topic */
export function TopicMissing() {
  const { t } = useTranslation()

  return (
    <div role="alert" className="px-5 py-24 text-center">
      <h1 className="mb-5 font-heading text-2xl font-semibold tracking-tight text-balance">
        {t('grammar.missing')}
      </h1>
      <Button size="lg" nativeButton={false} render={<Link to="/grammar" />}>
        {t('grammar.backToAll')}
      </Button>
    </div>
  )
}
