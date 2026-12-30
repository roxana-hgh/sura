import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useGoBack } from '@/lib/use-go-back'
import { TopicForm } from '../components/TopicForm'
import { TopicMissing } from '../components/TopicMissing'
import { useGrammar, useGrammarActions } from '../hooks/use-grammar'
import { valuesFromTopic } from '../schemas/topic.schema'

export function EditTopicPage() {
  const { t } = useTranslation()
  const { topicId = '' } = useParams()
  const goBack = useGoBack(`/grammar/${topicId}`)
  const { topics, categories } = useGrammar()
  const actions = useGrammarActions()
  const topic = topics.find(({ id }) => id === topicId)

  if (!topic) return <TopicMissing />

  return (
    <TopicForm
      key={topic.id}
      title={t('grammar.form.editTitle')}
      categories={categories}
      defaultValues={valuesFromTopic(topic)}
      submitLabel={t('common.save')}
      onSubmit={async (values) => {
        await actions.updateTopic(topic.id, values)
        return topic.id
      }}
      onSaved={goBack}
      onCancel={goBack}
    />
  )
}
