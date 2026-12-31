import { api, remove } from '@/lib/api'
import type { CategoryValues } from '@/lib/category.schema'
import type {
  GrammarCategory,
  GrammarTopic,
  GrammarTopicSummary,
  TopicInput,
} from './grammar'

const topics = '/grammar/topics'
const categories = '/grammar/categories'

export async function getTopics() {
  return (await api.get<GrammarTopicSummary[]>(topics)).data
}

export async function getTopic(id: string) {
  return (await api.get<GrammarTopic>(`${topics}/${id}`)).data
}

export async function createTopic(input: TopicInput) {
  return (await api.post<GrammarTopic>(topics, input)).data
}

/** Replaces the whole topic */
export async function updateTopic(id: string, input: TopicInput) {
  return (await api.put<GrammarTopic>(`${topics}/${id}`, input)).data
}

export function deleteTopic(id: string) {
  return remove(`${topics}/${id}`)
}

/** What the AI writes about a topic. Nothing is saved. */
export async function suggestTopic(title: string) {
  const { data } = await api.post<Omit<TopicInput, 'title'>>(
    '/grammar/suggestions',
    { title },
    // Free AI models are slow, and the API tries several of them
    { timeout: 120_000 },
  )
  return data
}

/** The grammar point Sura sees in a text, and the user's topic about it */
export type Identified = {
  /** Null when the text shows no grammar point */
  name: string | null
  explanation: string | null
  topicId: string | null
}

/** The context is the sentence of the text, if there is one */
export async function identifyTopic(text: string, context?: string) {
  const { data } = await api.post<Identified>(
    '/grammar/identify',
    { text, context },
    { timeout: 120_000 },
  )
  return data
}

export async function getCategories() {
  return (await api.get<GrammarCategory[]>(categories)).data
}

export async function createCategory(input: CategoryValues) {
  return (await api.post<GrammarCategory>(categories, input)).data
}

export async function updateCategory(id: string, input: CategoryValues) {
  await api.put(`${categories}/${id}`, input)
}

export function deleteCategory(id: string) {
  return remove(`${categories}/${id}`)
}
