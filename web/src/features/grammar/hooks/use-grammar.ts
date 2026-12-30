import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import type { CategoryValues } from '@/lib/category.schema'
import type { GrammarTopic } from '../lib/grammar'
import * as grammarApi from '../lib/grammar-api'
import { topicFromValues, type TopicValues } from '../schemas/topic.schema'

// The user id is part of the key, as in the knowledge feature
function useGrammarKey() {
  return ['grammar', useCurrentUser().id]
}

/** The list, without the parts that only the page of a topic shows */
export function useTopics() {
  return useQuery({
    queryKey: [...useGrammarKey(), 'topics'],
    queryFn: grammarApi.getTopics,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: [...useGrammarKey(), 'categories'],
    queryFn: grammarApi.getCategories,
  })
}

/** One whole topic, to read */
export function useTopic(id: string) {
  return useQuery({
    queryKey: [...useGrammarKey(), 'topic', id],
    queryFn: () => grammarApi.getTopic(id),
  })
}

/**
 * One whole topic, to edit. Saving replaces everything, so the form always
 * starts with a fresh copy, and never loads it again while it is open.
 */
export function useTopicToEdit(id: string) {
  return useQuery({
    queryKey: [...useGrammarKey(), 'topic-to-edit', id],
    queryFn: () => grammarApi.getTopic(id),
    staleTime: Infinity,
    gcTime: 0,
  })
}

/** Everything that changes grammar. Each function rejects when it fails. */
export function useGrammarActions() {
  const queryClient = useQueryClient()
  const key = useGrammarKey()

  // Only the lists. "all": also when no page shows them now, so the list is
  // up to date when it opens after the form.
  const reload = () =>
    Promise.all(
      ['topics', 'categories'].map((name) =>
        queryClient.invalidateQueries({
          queryKey: [...key, name],
          refetchType: 'all',
        }),
      ),
    )

  const { mutateAsync: run } = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    // Returned, so the form stays open until the lists are up to date
    onSuccess: reload,
    onError: () => void reload(),
  })

  /** The page of the topic opens with what was just saved */
  function keep(topic: GrammarTopic) {
    queryClient.setQueryData([...key, 'topic', topic.id], topic)
  }

  return {
    /** Returns the id of the new topic */
    async addTopic(values: TopicValues) {
      let id = ''
      await run(async () => {
        const topic = await grammarApi.createTopic(topicFromValues(values))
        keep(topic)
        id = topic.id
      })
      return id
    },
    async updateTopic(id: string, values: TopicValues) {
      await run(async () => {
        keep(await grammarApi.updateTopic(id, topicFromValues(values)))
      })
    },
    async deleteTopic(id: string) {
      await run(() => grammarApi.deleteTopic(id))
    },
    /** Returns the id of the new category */
    async addCategory(values: CategoryValues) {
      let id = ''
      await run(async () => {
        id = (await grammarApi.createCategory(values)).id
      })
      return id
    },
    async updateCategory(id: string, values: CategoryValues) {
      await run(() => grammarApi.updateCategory(id, values))
    },
    /** Its topics stay. They only lose this category. */
    async deleteCategory(id: string) {
      await run(() => grammarApi.deleteCategory(id))
    },
  }
}
