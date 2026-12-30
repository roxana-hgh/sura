import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useGoBack } from '@/lib/use-go-back'
import { TopicFallback } from '../components/TopicFallback'
import { TopicForm } from '../components/TopicForm'
import {
  useCategories,
  useGrammarActions,
  useTopicToEdit,
} from '../hooks/use-grammar'
import { valuesFromTopic } from '../schemas/topic.schema'

export function EditTopicPage() {
  const { t } = useTranslation()
  const { topicId = '' } = useParams()
  const goBack = useGoBack(`/grammar/${topicId}`)
  const topic = useTopicToEdit(topicId)
  const categories = useCategories()
  const actions = useGrammarActions()

  // Data first: a failed reload in the background must not close the form
  if (!topic.data || !categories.data) {
    return (
      <TopicFallback
        error={topic.error ?? categories.error}
        onRetry={() => {
          if (topic.isError) void topic.refetch()
          if (categories.isError) void categories.refetch()
        }}
      />
    )
  }

  return (
    <TopicForm
      key={topicId}
      title={t('grammar.form.editTitle')}
      categories={categories.data}
      defaultValues={valuesFromTopic(topic.data)}
      submitLabel={t('common.save')}
      onSubmit={async (values) => {
        await actions.updateTopic(topicId, values)
        return topicId
      }}
      onSaved={goBack}
      onCancel={goBack}
    />
  )
}
