import { api, remove } from '@/lib/api'
import type { CategoryValues } from '@/lib/category.schema'
import type { KnowledgeCategory, KnowledgeItem } from './knowledge'

export type ItemInput = Omit<KnowledgeItem, 'id' | 'createdAt' | 'capture'>

/** What the AI suggests for a term */
export type Suggestion = Omit<ItemInput, 'term' | 'explanation'>

const items = '/knowledge/items'
const categories = '/knowledge/categories'

export async function getItems() {
  return (await api.get<KnowledgeItem[]>(items)).data
}

/** With a captureId, that text leaves the Inbox at the same moment */
export async function createItem(input: ItemInput & { captureId?: string }) {
  return (await api.post<KnowledgeItem>(items, input)).data
}

export async function updateItem(id: string, input: ItemInput) {
  return (await api.put<KnowledgeItem>(`${items}/${id}`, input)).data
}

export function deleteItem(id: string) {
  return remove(`${items}/${id}`)
}

/** The context is the sentence where the term was found, if there is one */
export async function suggestItem(term: string, context?: string) {
  const { data } = await api.post<Suggestion>(
    '/knowledge/suggestions',
    { term, context },
    // Free AI models are slow, and the API tries several of them
    { timeout: 120_000 },
  )
  return data
}

export async function getCategories() {
  return (await api.get<KnowledgeCategory[]>(categories)).data
}

export async function createCategory(input: CategoryValues) {
  return (await api.post<KnowledgeCategory>(categories, input)).data
}

export async function updateCategory(id: string, input: CategoryValues) {
  return (await api.put<KnowledgeCategory>(`${categories}/${id}`, input)).data
}

export function deleteCategory(id: string) {
  return remove(`${categories}/${id}`)
}
