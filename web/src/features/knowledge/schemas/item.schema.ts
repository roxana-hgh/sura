import { z } from 'zod'
import { cefrLevels } from '@/lib/profile-options'
import { isTooLong, type RichTextNode } from '@/lib/rich-text'
import {
  canHavePartOfSpeech,
  knowledgeTypes,
  partsOfSpeech,
  type KnowledgeItem,
} from '../lib/knowledge'

/** The same limit as in the API */
export const maxExamples = 50

const exampleSchema = z
  .object({
    text: z.string().trim().max(1000),
    translation: z.string().trim().max(1000),
    note: z.string().trim().max(2000),
  })
  // A completely empty example is fine, it is left out when saving
  .refine(({ text, translation, note }) => text || (!translation && !note), {
    path: ['text'],
  })

// Only the term is required, so saving something stays quick. The limits are
// the same as in the API, which checks them again.
export const itemSchema = z.object({
  term: z.string().trim().min(1).max(500),
  categoryIds: z.array(z.string()),
  meaning: z.string().trim().max(5000),
  translation: z.string().trim().max(5000),
  // Comes from the editor, so only its size can be wrong
  explanation: z
    .custom<RichTextNode | null>()
    .refine((value) => !isTooLong(value, 30_000)),
  examples: z.array(exampleSchema),
  type: z.enum(knowledgeTypes).nullable(),
  partOfSpeech: z.enum(partsOfSpeech).nullable(),
  pronunciation: z.string().trim().max(200),
  level: z.enum(cefrLevels).nullable(),
})

export type ItemValues = z.infer<typeof itemSchema>

export const emptyExample = { text: '', translation: '', note: '' }

export const emptyItemValues: ItemValues = {
  term: '',
  categoryIds: [],
  meaning: '',
  translation: '',
  explanation: null,
  // One empty field, ready to type in
  examples: [emptyExample],
  type: null,
  partOfSpeech: null,
  pronunciation: '',
  level: null,
}

export function valuesFromItem(
  item: Omit<KnowledgeItem, 'id' | 'createdAt' | 'capture'>,
): ItemValues {
  return {
    term: item.term,
    categoryIds: item.categoryIds,
    meaning: item.meaning ?? '',
    translation: item.translation ?? '',
    explanation: item.explanation,
    examples: item.examples.length
      ? item.examples.map(({ text, translation, note }) => ({
          text,
          translation: translation ?? '',
          note: note ?? '',
        }))
      : [emptyExample],
    type: item.type,
    partOfSpeech: item.partOfSpeech,
    pronunciation: item.pronunciation ?? '',
    level: item.level,
  }
}

export function itemFromValues(
  values: ItemValues,
): Omit<KnowledgeItem, 'id' | 'createdAt' | 'capture'> {
  return {
    ...values,
    examples: values.examples.filter(({ text }) => text),
    // The form hides it for phrases and sentences, so do not save an old choice
    partOfSpeech: canHavePartOfSpeech(values.type) ? values.partOfSpeech : null,
  }
}
