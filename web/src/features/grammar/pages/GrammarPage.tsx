import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LibrarySkeleton } from '@/components/common/LibrarySkeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { GrammarLibrary } from '../components/GrammarLibrary'
import { useCategories, useTopics } from '../hooks/use-grammar'

export function GrammarPage() {
  const { t } = useTranslation()
  const topics = useTopics()
  const categories = useCategories()

  if (topics.data && categories.data) {
    return <GrammarLibrary topics={topics.data} categories={categories.data} />
  }

  return (
    <div className="@container">
      <PageHeader
        title={t('pages.grammar.title')}
        description={t('pages.grammar.description')}
        action={
          // Holds the place of the real button
          <Button disabled>
            <Plus aria-hidden="true" />
            {t('grammar.add')}
          </Button>
        }
      />
      {topics.isError || categories.isError ? (
        <div role="alert" className="py-12 text-center">
          <p className="mb-4 text-sm text-muted-foreground">
            {t('grammar.loadFailed')}
          </p>
          <Button
            onClick={() => {
              if (topics.isError) void topics.refetch()
              if (categories.isError) void categories.refetch()
            }}
          >
            {t('common.retry')}
          </Button>
        </div>
      ) : (
        <LibrarySkeleton label={t('grammar.loading')} />
      )}
    </div>
  )
}
