import type { CategoryColor } from './category-colors'

/** Made by the user, so the name is content and has no i18n key */
export type KnowledgeCategory = {
  id: string
  name: string
  color: CategoryColor
}

export type KnowledgeItem = {
  id: string
  term: string
  categoryIds: string[]
  /** In English */
  meaning: string | null
  /** In the user's own language, for example Persian */
  translation: string | null
  examples: string[]
}

export function matchesSearch(item: KnowledgeItem, query: string) {
  const term = query.trim().toLowerCase()
  return [
    item.term,
    item.meaning ?? '',
    item.translation ?? '',
    ...item.examples,
  ].some((text) => text.toLowerCase().includes(term))
}

/** Filter value for items without a category */
export const uncategorized = 'uncategorized'
