import { z } from 'zod'
import { cefrLevels } from '@/lib/profile-options'
import { isTooLong, type RichTextNode } from '@/lib/rich-text'
import type { GrammarExample, GrammarTopic } from '../lib/grammar'

export const maxPatterns = 20
export const maxUsages = 20
/** In one list: the topic has one, and so does each use */
export const maxExamples = 50

const patternSchema = z
  .object({
    label: z.string().trim().max(60),
    pattern: z.string().trim().max(300),
  })
  // A completely empty row is fine, it is left out when saving
  .refine(({ label, pattern }) => pattern || !label, { path: ['pattern'] })

type ExampleValues = Record<'text' | 'wrong' | 'translation' | 'note', string>

const exampleSchema = z
  .object({
    text: z.string().trim().max(1000),
    wrong: z.string().trim().max(1000),
    translation: z.string().trim().max(1000),
    note: z.string().trim().max(2000),
  })
  // Completely empty is fine here too
  .refine((example) => example.text || !hasContent(example), {
    path: ['text'],
  })

const usageSchema = z
  .object({
    title: z.string().trim().max(200),
    description: z.string().trim().max(2000),
    examples: z.array(exampleSchema).max(maxExamples),
  })
  .refine(
    ({ title, description, examples }) =>
      title || (!description && !examples.some(hasContent)),
    { path: ['title'] },
  )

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
  usages: z.array(usageSchema).max(maxUsages),
  examples: z.array(exampleSchema).max(maxExamples),
})

export type TopicValues = z.infer<typeof topicSchema>

/** True when something is written in one of its fields */
export function hasContent(example: ExampleValues) {
  const { text, wrong, translation, note } = example
  return [text, wrong, translation, note].some((value) => value.trim() !== '')
}

export const emptyPattern = { label: '', pattern: '' }
export const emptyExample = { text: '', wrong: '', translation: '', note: '' }

export const emptyTopicValues: TopicValues = {
  title: '',
  summary: '',
  categoryId: null,
  level: null,
  // One empty row, ready to type in
  patterns: [emptyPattern],
  explanation: null,
  usages: [],
  examples: [],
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
    usages: topic.usages.map(({ title, description, examples }) => ({
      title,
      description: description ?? '',
      examples: examples.map(valuesFromExample),
    })),
    examples: topic.examples.map(valuesFromExample),
  }
}

function valuesFromExample(example: GrammarExample): ExampleValues {
  return {
    text: example.text,
    wrong: example.wrong ?? '',
    translation: example.translation ?? '',
    note: example.note ?? '',
  }
}

/** Leaves out the empty rows. Empty text is saved as null */
export function topicFromValues(values: TopicValues): Omit<GrammarTopic, 'id'> {
  return {
    ...values,
    summary: values.summary || null,
    patterns: values.patterns
      .filter(({ pattern }) => pattern)
      .map(({ label, pattern }) => ({ label: label || null, pattern })),
    usages: values.usages
      .filter(({ title }) => title)
      .map(({ title, description, examples }) => ({
        title,
        description: description || null,
        examples: examplesFromValues(examples),
      })),
    examples: examplesFromValues(values.examples),
  }
}

function examplesFromValues(examples: ExampleValues[]): GrammarExample[] {
  return examples
    .filter(({ text }) => text)
    .map(({ text, wrong, translation, note }) => ({
      text,
      wrong: wrong || null,
      translation: translation || null,
      note: note || null,
    }))
}
