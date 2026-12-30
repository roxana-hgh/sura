import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { useGoBack } from '@/lib/use-go-back'
import { TopicForm } from '../components/TopicForm'
import { useGrammar, useGrammarActions } from '../hooks/use-grammar'
import { emptyTopicValues } from '../schemas/topic.schema'

export function NewTopicPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const goBack = useGoBack('/grammar')
  const { categories } = useGrammar()
  const actions = useGrammarActions()
  // The category that was open in the list
  const [params] = useSearchParams()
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
