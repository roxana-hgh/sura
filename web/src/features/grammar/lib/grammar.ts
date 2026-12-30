import type { CategoryColor } from '@/lib/category-colors'
import type { CefrLevel } from '@/lib/profile-options'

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
}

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
