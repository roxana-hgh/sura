import { useState } from 'react'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { useGoBack } from '@/lib/use-go-back'
import { GrammarTopicView } from '../components/GrammarTopicView'
import { TopicMissing } from '../components/TopicMissing'
import { useGrammar, useGrammarActions } from '../hooks/use-grammar'

export function GrammarTopicPage() {
  const { t } = useTranslation()
  const { topicId } = useParams()
  const goBack = useGoBack('/grammar')
  const { topics, categories } = useGrammar()
  const actions = useGrammarActions()
  const [deletedId, setDeletedId] = useState<string | null>(null)
  const topic = topics.find(({ id }) => id === topicId)

  // Nothing for the moment before the list opens, not "does not exist"
  if (topicId === deletedId) return null
  if (!topic) return <TopicMissing />

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-2 flex items-center gap-2 md:mb-3">
        <Button
          variant="ghost"
          className="-ms-3 text-muted-foreground"
          onClick={goBack}
        >
          <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
          {t('grammar.back')}
        </Button>
        <ConfirmDialog
          trigger={
            <Button
              variant="ghost"
              size="icon-lg"
              title={t('grammar.delete')}
              aria-label={t('grammar.delete')}
              className="ms-auto text-muted-foreground hover:text-destructive"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          }
          title={t('grammar.deleteTitle', { title: topic.title })}
          description={t('grammar.deleteDescription')}
          confirmLabel={t('grammar.delete')}
          onConfirm={async () => {
            await actions.deleteTopic(topic.id)
            setDeletedId(topic.id)
            goBack()
          }}
        />
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to={`/grammar/${topic.id}/edit`} />}
        >
          <Pencil aria-hidden="true" />
          {t('common.edit')}
        </Button>
      </div>
      <GrammarTopicView
        key={topic.id}
        topic={topic}
        category={categories.find(({ id }) => id === topic.categoryId)}
      />
    </div>
  )
}
