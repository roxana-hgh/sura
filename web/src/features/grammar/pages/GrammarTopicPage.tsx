import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useGoBack } from '@/lib/use-go-back'
import { grammarCategories, grammarTopics } from '@/mocks/grammar'
import { GrammarTopicView } from '../components/GrammarTopicView'

export function GrammarTopicPage() {
  const { t } = useTranslation()
  const { topicId } = useParams()
  const goBack = useGoBack('/grammar')
  const topic = grammarTopics.find(({ id }) => id === topicId)

  if (!topic) {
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

  return (
    <div className="mx-auto max-w-3xl">
      <Button
        variant="ghost"
        className="mb-2 -ms-3 text-muted-foreground md:mb-3"
        onClick={goBack}
      >
        <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
        {t('grammar.back')}
      </Button>
      <GrammarTopicView
        key={topic.id}
        topic={topic}
        category={grammarCategories.find(({ id }) => id === topic.categoryId)}
      />
    </div>
  )
}
