import { useQueryClient } from '@tanstack/react-query'
import { useKnowledgeActions } from '@/features/knowledge/hooks/use-knowledge'
import type { ItemValues } from '@/features/knowledge/schemas/item.schema'
import { errorCode } from '@/lib/api'
import type { Capture } from '../lib/captures-api'
import { useCapturesKey } from './use-captures'

/** gone: the text had already left the Inbox, so nothing new was saved */
export type SortResult = 'saved' | 'gone'

/** Saves an item made from a capture. The API takes the text out of the Inbox. */
export function useSortCapture() {
  const queryClient = useQueryClient()
  const queryKey = useCapturesKey()
  const { addItem } = useKnowledgeActions()

  return async (captureId: string, values: ItemValues): Promise<SortResult> => {
    try {
      await addItem(values, captureId)
    } catch (error) {
      await queryClient.invalidateQueries({ queryKey })
      // Sorted in another tab, or saved here and only the answer got lost
      const isGone =
        errorCode(error) === 'NOT_IN_INBOX' ||
        !queryClient
          .getQueryData<Capture[]>(queryKey)
          ?.some(({ id }) => id === captureId)
      if (isGone) return 'gone'
      throw error
    }
    await queryClient.invalidateQueries({ queryKey })
    return 'saved'
  }
}
