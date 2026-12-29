import { z } from 'zod'
import type { KnowledgeItem } from '../lib/knowledge'

function toLines(text: string) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

// Only the term is required, so saving something stays quick. The limits are
// the same as in the API, which checks them again.
export const itemSchema = z.object({
  term: z.string().trim().min(1).max(500),
  categoryIds: z.array(z.string()),
  meaning: z.string().trim().max(5000),
  translation: z.string().trim().max(5000),
  /** One example per line */
  examples: z.string().refine((text) => {
    const lines = toLines(text)
    return lines.length <= 50 && lines.every((line) => line.length <= 1000)
  }),
})

export type ItemValues = z.infer<typeof itemSchema>

export function valuesFromItem(item: KnowledgeItem): ItemValues {
  return {
    term: item.term,
    categoryIds: item.categoryIds,
    meaning: item.meaning ?? '',
    translation: item.translation ?? '',
    examples: item.examples.join('\n'),
  }
}

export function itemFromValues(values: ItemValues): Omit<KnowledgeItem, 'id'> {
  return { ...values, examples: toLines(values.examples) }
}
