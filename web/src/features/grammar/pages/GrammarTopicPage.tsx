import { ArrowLeft, Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useGoBack } from '@/lib/use-go-back'
import { GrammarTopicView } from '../components/GrammarTopicView'
import { TopicMissing } from '../components/TopicMissing'
import { useGrammar } from '../hooks/use-grammar'

export function GrammarTopicPage() {
  const { t } = useTranslation()
  const { topicId } = useParams()
  const goBack = useGoBack('/grammar')
  const { topics, categories } = useGrammar()
  const topic = topics.find(({ id }) => id === topicId)

  if (!topic) return <TopicMissing />

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-2 flex items-center justify-between gap-2 md:mb-3">
        <Button
          variant="ghost"
          className="-ms-3 text-muted-foreground"
          onClick={goBack}
        >
          <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
          {t('grammar.back')}
        </Button>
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
