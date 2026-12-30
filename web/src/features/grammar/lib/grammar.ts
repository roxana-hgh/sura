import type { CategoryColor } from '@/lib/category-colors'
import type { CefrLevel } from '@/lib/profile-options'
import type { RichTextNode } from '@/lib/rich-text'

/** Made by the user, so the name is content and has no i18n key */
export type GrammarCategory = {
  id: string
  name: string
  color: CategoryColor
}

/** One line of the structure of a topic */
export type GrammarPattern = {
  /** For example "Question" or "If clause" */
  label: string | null
  /** For example "have / has + past participle" */
  pattern: string
}

/** What the list shows of a topic */
export type GrammarTopicSummary = {
  id: string
  title: string
  /** One line that says what the topic is about */
  summary: string | null
  level: CefrLevel | null
  /** A topic is in one category or none */
  categoryId: string | null
  patterns: GrammarPattern[]
  createdAt: string
}

export type GrammarExample = {
  /** The correct sentence. Can have more than one line */
  text: string
  /** The same sentence with a common mistake */
  wrong: string | null
  /** In the user's own language */
  translation: string | null
  note: string | null
}

/** One situation where the topic is used, for example "Life experiences" */
export type GrammarUsage = {
  title: string
  description: string | null
  examples: GrammarExample[]
}

export type GrammarTopic = GrammarTopicSummary & {
  explanation: RichTextNode | null
  usages: GrammarUsage[]
  /** Examples that belong to no usage */
  examples: GrammarExample[]
}

/** What the user fills in */
export type TopicInput = Omit<GrammarTopic, 'id' | 'createdAt'>

export function matchesSearch(topic: GrammarTopicSummary, query: string) {
  const term = query.trim().toLowerCase()
  return [
    topic.title,
    topic.summary ?? '',
    ...topic.patterns.flatMap(({ label, pattern }) => [label ?? '', pattern]),
  ].some((text) => text.toLowerCase().includes(term))
}

/** Filter value for topics without a category */
export const uncategorized = 'uncategorized'
