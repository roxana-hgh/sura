import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import * as knowledgeApi from '../lib/knowledge-api'
import type { CategoryValues } from '../schemas/category.schema'
import { itemFromValues, type ItemValues } from '../schemas/item.schema'

// The user id is part of the key, so the next person who logs in in this tab
// never sees the cached data of the last one.
function useKnowledgeKey() {
  return ['knowledge', useCurrentUser().id]
}

/** Loads the items and categories. */
export function useKnowledge() {
  const key = useKnowledgeKey()
  const items = useQuery({
    queryKey: [...key, 'items'],
    queryFn: knowledgeApi.getItems,
  })
  const categories = useQuery({
    queryKey: [...key, 'categories'],
    queryFn: knowledgeApi.getCategories,
  })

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
  const reload = () => queryClient.invalidateQueries({ queryKey })

  // One mutation for all actions: they all end with loading the lists again
  const { mutateAsync: run } = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    // Returned, so the form stays open until the lists are up to date
    onSuccess: reload,
    onError: () => void reload(),
  })

  return {
    async addItem(values: ItemValues) {
      await run(() => knowledgeApi.createItem(itemFromValues(values)))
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
