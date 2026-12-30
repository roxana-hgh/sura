import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LibrarySkeleton } from '@/components/common/LibrarySkeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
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
          <Button disabled>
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
          <Button onClick={retry}>{t('common.retry')}</Button>
        </div>
      ) : (
        <LibrarySkeleton label={t('knowledge.loading')} />
      )}
    </div>
  )
}
