import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { useGoBack } from '@/lib/use-go-back'
import { TopicFallback } from '../components/TopicFallback'
import { TopicForm } from '../components/TopicForm'
import { useCategories, useGrammarActions } from '../hooks/use-grammar'
import { emptyTopicValues } from '../schemas/topic.schema'

export function NewTopicPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const goBack = useGoBack('/grammar')
  const { data: categories, error, refetch } = useCategories()
  const actions = useGrammarActions()
  const [params] = useSearchParams()

  if (!categories) {
    return <TopicFallback error={error} onRetry={() => void refetch()} />
  }

  // The category that was open in the list
  const category = categories.find(({ id }) => id === params.get('category'))

  return (
    <TopicForm
      title={t('grammar.form.newTitle')}
      categories={categories}
      defaultValues={{ ...emptyTopicValues, categoryId: category?.id ?? null }}
      submitLabel={t('grammar.form.add')}
      onSubmit={actions.addTopic}
      // Takes the place of the form, so "Back" goes to the list
      onSaved={(id) => void navigate(`/grammar/${id}`, { replace: true })}
      onCancel={goBack}
    />
  )
}
