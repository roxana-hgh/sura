import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { KnowledgeLibrary } from '../components/KnowledgeLibrary'
import { useKnowledge } from '../hooks/use-knowledge'

export function KnowledgePage() {
  const { t } = useTranslation()
  const { items, categories, isError, retry } = useKnowledge()

  if (items && categories) {
    return <KnowledgeLibrary items={items} categories={categories} />
  }

  return (
    <div className="@container">
      <PageHeader
        title={t('pages.knowledge.title')}
        description={t('pages.knowledge.description')}
        action={
          // Holds the place of the real button
          <Button disabled className="max-md:h-11">
            <Plus aria-hidden="true" />
            {t('knowledge.item.add')}
          </Button>
        }
      />
      {isError ? (
        <div role="alert" className="py-12 text-center">
          <p className="mb-4 text-sm text-muted-foreground">
            {t('knowledge.loadFailed')}
          </p>
          <Button className="max-md:h-11" onClick={retry}>
            {t('common.retry')}
          </Button>
        </div>
      ) : (
        <KnowledgeSkeleton />
      )}
    </div>
  )
}

// Appears only when loading is slow, so a fast answer does not flicker
function KnowledgeSkeleton() {
  const { t } = useTranslation()

  return (
    <div
      role="status"
      className="mt-3 animate-in delay-300 duration-300 fill-mode-both fade-in-0 md:mt-5"
    >
      <span className="sr-only">{t('knowledge.loading')}</span>
      <Skeleton className="h-11 rounded-full" />
      <Skeleton className="mt-3 h-9 w-3/4 rounded-full" />
      <div className="mt-4 grid gap-3.5 md:mt-6 @xl:grid-cols-2 @4xl:grid-cols-3">
        {[1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-48 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
