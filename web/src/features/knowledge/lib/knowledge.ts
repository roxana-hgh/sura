import type { CefrLevel } from '@/lib/profile-options'
import { plainText, type RichTextNode } from '@/lib/rich-text'
import type { CategoryColor } from '@/lib/category-colors'

// The same values as the enums in api/prisma/schema.prisma.
// Labels: knowledge.types.* and knowledge.partsOfSpeech.* in the i18n files.
export const knowledgeTypes = ['word', 'phrase', 'sentence'] as const

export const partsOfSpeech = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'preposition',
  'conjunction',
  'determiner',
  'interjection',
] as const

export type KnowledgeType = (typeof knowledgeTypes)[number]
export type PartOfSpeech = (typeof partsOfSpeech)[number]

/** Made by the user, so the name is content and has no i18n key */
export type KnowledgeCategory = {
  id: string
  name: string
  color: CategoryColor
}

export type KnowledgeExample = {
  /** Can have more than one line */
  text: string
  /** In the user's own language */
  translation: string | null
  note: string | null
}

export type KnowledgeItem = {
  id: string
  term: string
  categoryIds: string[]
  /** In English */
  meaning: string | null
  /** In the user's own language, for example Persian */
  translation: string | null
  /** Usage, nuances and anything else, as rich text */
  explanation: RichTextNode | null
  examples: KnowledgeExample[]
  type: KnowledgeType | null
  partOfSpeech: PartOfSpeech | null
  pronunciation: string | null
  level: CefrLevel | null
  /** Set by the API */
  createdAt: string
  /** The text in the Inbox that it was made from, exactly as it was written */
  capture: { text: string; createdAt: string } | null
}

/** Only a word has one. Without a type, the item may still be a word. */
export function canHavePartOfSpeech(type: KnowledgeType | null) {
  return type === null || type === 'word'
}

export function matchesSearch(item: KnowledgeItem, query: string) {
  const term = query.trim().toLowerCase()
  return [
    item.term,
    item.meaning ?? '',
    item.translation ?? '',
    item.explanation ? plainText(item.explanation) : '',
    ...item.examples.flatMap(({ text, translation, note }) => [
      text,
      translation ?? '',
      note ?? '',
    ]),
  ].some((text) => text.toLowerCase().includes(term))
}

/** Filter value for items without a category */
export const uncategorized = 'uncategorized'
