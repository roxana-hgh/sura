import { useQueryClient } from '@tanstack/react-query'
import { useKnowledgeActions } from '@/features/knowledge/hooks/use-knowledge'
import type { ItemValues } from '@/features/knowledge/schemas/item.schema'
import { useCapturesKey } from './use-captures'

/** Saves an item made from a capture. The API takes the text out of the Inbox. */
export function useSortCapture() {
  const queryClient = useQueryClient()
  const queryKey = useCapturesKey()
  const { addItem } = useKnowledgeActions()

  return async (captureId: string, values: ItemValues) => {
    try {
      await addItem(values, captureId)
    } finally {
      // Also after an error: maybe it was already sorted in another tab
      await queryClient.invalidateQueries({ queryKey })
    }
  }
}
