import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useReviewsKey } from '@/features/review/hooks/use-reviews'
import * as knowledgeApi from '../lib/knowledge-api'
import type { CategoryValues } from '@/lib/category.schema'
import { itemFromValues, type ItemValues } from '../schemas/item.schema'

// The user id is part of the key, so the next person who logs in in this tab
// never sees the cached data of the last one.
function useKnowledgeKey() {
  return ['knowledge', useCurrentUser().id]
}

export function useCategories() {
  return useQuery({
    queryKey: [...useKnowledgeKey(), 'categories'],
    queryFn: knowledgeApi.getCategories,
  })
}

/** Loads the items and categories. */
export function useKnowledge() {
  const key = useKnowledgeKey()
  const items = useQuery({
    queryKey: [...key, 'items'],
    queryFn: knowledgeApi.getItems,
  })
  const categories = useCategories()

  return {
    items: items.data,
    categories: categories.data,
    isError: items.isError || categories.isError,
    retry() {
      if (items.isError) void items.refetch()
      if (categories.isError) void categories.refetch()
    },
  }
}

/** Everything that changes knowledge. Each function rejects when it fails. */
export function useKnowledgeActions() {
  const queryClient = useQueryClient()
  const queryKey = useKnowledgeKey()
  const reviewsKey = useReviewsKey()
  const reload = () => {
    // A new, changed or deleted item can change what is ready to review, and
    // the reviews of a deleted item are gone. Not
    // returned: the form does not wait for it.
    void queryClient.invalidateQueries({ queryKey: reviewsKey })
    return queryClient.invalidateQueries({ queryKey })
  }

  // One mutation for all actions: they all end with loading the lists again
  const { mutateAsync: run } = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    // Returned, so the form stays open until the lists are up to date
    onSuccess: reload,
    onError: () => void reload(),
  })

  return {
    /** Returns the id of the new item */
    async addItem(values: ItemValues, captureId?: string) {
      let id = ''
      await run(async () => {
        id = (
          await knowledgeApi.createItem({
            ...itemFromValues(values),
            captureId,
          })
        ).id
      })
      return id
    },
    async updateItem(id: string, values: ItemValues) {
      await run(() => knowledgeApi.updateItem(id, itemFromValues(values)))
    },
    async deleteItem(id: string) {
      await run(() => knowledgeApi.deleteItem(id))
    },
    /** Returns the id of the new category */
    async addCategory(values: CategoryValues) {
      let id = ''
      await run(async () => {
        id = (await knowledgeApi.createCategory(values)).id
      })
      return id
    },
    async updateCategory(id: string, values: CategoryValues) {
      await run(() => knowledgeApi.updateCategory(id, values))
    },
    async deleteCategory(id: string) {
      await run(() => knowledgeApi.deleteCategory(id))
    },
  }
}
