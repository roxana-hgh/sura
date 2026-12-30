import { z } from 'zod'
import { cefrLevels } from '@/lib/profile-options'
import {
  canHavePartOfSpeech,
  knowledgeTypes,
  partsOfSpeech,
  type KnowledgeItem,
} from '../lib/knowledge'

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
  type: z.enum(knowledgeTypes).nullable(),
  partOfSpeech: z.enum(partsOfSpeech).nullable(),
  pronunciation: z.string().trim().max(200),
  level: z.enum(cefrLevels).nullable(),
})

export type ItemValues = z.infer<typeof itemSchema>

export const emptyItemValues: ItemValues = {
  term: '',
  categoryIds: [],
  meaning: '',
  translation: '',
  examples: '',
  type: null,
  partOfSpeech: null,
  pronunciation: '',
  level: null,
}

export function valuesFromItem(item: KnowledgeItem): ItemValues {
  return {
    term: item.term,
    categoryIds: item.categoryIds,
    meaning: item.meaning ?? '',
    translation: item.translation ?? '',
    examples: item.examples.join('\n'),
    type: item.type,
    partOfSpeech: item.partOfSpeech,
    pronunciation: item.pronunciation ?? '',
    level: item.level,
  }
}

export function itemFromValues(values: ItemValues): Omit<KnowledgeItem, 'id'> {
  return {
    ...values,
    examples: toLines(values.examples),
    // The form hides it for phrases and sentences, so do not save an old choice
    partOfSpeech: canHavePartOfSpeech(values.type) ? values.partOfSpeech : null,
  }
}
