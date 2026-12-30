import { useSyncExternalStore } from 'react'
import type {
  GrammarCategory,
  GrammarTopic,
} from '@/features/grammar/lib/grammar'
import { grammarCategories, grammarTopics } from './grammar'

// Temporary: keeps the data in memory until the API exists, so changes are
// gone after a reload.
let data = { topics: grammarTopics, categories: grammarCategories }
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function change(next: Partial<typeof data>) {
  data = { ...data, ...next }
  listeners.forEach((listener) => listener())
}

export function useMockGrammar() {
  return useSyncExternalStore(subscribe, () => data)
}

export function createMockTopic(input: Omit<GrammarTopic, 'id'>) {
  const id = crypto.randomUUID()
  change({ topics: [{ ...input, id }, ...data.topics] })
  return id
}

export function updateMockTopic(id: string, input: Omit<GrammarTopic, 'id'>) {
  change({
    topics: data.topics.map((topic) =>
      topic.id === id ? { ...input, id } : topic,
    ),
  })
}

export function deleteMockTopic(id: string) {
  change({ topics: data.topics.filter((topic) => topic.id !== id) })
}

export function createMockCategory(input: Omit<GrammarCategory, 'id'>) {
  const id = crypto.randomUUID()
  change({ categories: [...data.categories, { ...input, id }] })
  return id
}

export function updateMockCategory(
  id: string,
  input: Omit<GrammarCategory, 'id'>,
) {
  change({
    categories: data.categories.map((category) =>
      category.id === id ? { ...input, id } : category,
    ),
  })
}

export function deleteMockCategory(id: string) {
  change({
    categories: data.categories.filter((category) => category.id !== id),
    topics: data.topics.map((topic) =>
      topic.categoryId === id ? { ...topic, categoryId: null } : topic,
    ),
  })
}
