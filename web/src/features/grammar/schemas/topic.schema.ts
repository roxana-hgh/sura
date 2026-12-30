import { z } from 'zod'
import { cefrLevels } from '@/lib/profile-options'
import { isTooLong, type RichTextNode } from '@/lib/rich-text'
import type { GrammarTopic } from '../lib/grammar'

export const maxPatterns = 20

const patternSchema = z
  .object({
    label: z.string().trim().max(60),
    pattern: z.string().trim().max(300),
  })
  // A completely empty row is fine, it is left out when saving
  .refine(({ label, pattern }) => pattern || !label, { path: ['pattern'] })

// Only the title is required, so a topic can be filled in later
export const topicSchema = z.object({
  title: z.string().trim().min(1).max(200),
  summary: z.string().trim().max(300),
  categoryId: z.string().nullable(),
  level: z.enum(cefrLevels).nullable(),
  patterns: z.array(patternSchema).max(maxPatterns),
  // Comes from the editor, so only its size can be wrong
  explanation: z
    .custom<RichTextNode | null>()
    .refine((value) => !isTooLong(value, 30_000)),
})

export type TopicValues = z.infer<typeof topicSchema>

export const emptyPattern = { label: '', pattern: '' }

export const emptyTopicValues: TopicValues = {
  title: '',
  summary: '',
  categoryId: null,
  level: null,
  // One empty row, ready to type in
  patterns: [emptyPattern],
  explanation: null,
}

export function valuesFromTopic(topic: GrammarTopic): TopicValues {
  return {
    title: topic.title,
    summary: topic.summary ?? '',
    categoryId: topic.categoryId,
    level: topic.level,
    patterns: topic.patterns.length
      ? topic.patterns.map(({ label, pattern }) => ({
          label: label ?? '',
          pattern,
        }))
      : [emptyPattern],
    explanation: topic.explanation,
  }
}

/** Empty text is saved as null */
export function topicFromValues(values: TopicValues) {
  return {
    ...values,
    summary: values.summary || null,
    patterns: values.patterns
      .filter(({ pattern }) => pattern)
      .map(({ label, pattern }) => ({ label: label || null, pattern })),
  }
}
