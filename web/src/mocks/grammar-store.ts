import { useSyncExternalStore } from 'react'
import type { GrammarTopic } from '@/features/grammar/lib/grammar'
import { grammarTopics } from './grammar'

// Temporary: keeps the topics in memory until the API exists, so changes are
// gone after a reload.
let topics = grammarTopics
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function change(next: GrammarTopic[]) {
  topics = next
  listeners.forEach((listener) => listener())
}

export function useMockTopics() {
  return useSyncExternalStore(subscribe, () => topics)
}

export function createMockTopic(input: Omit<GrammarTopic, 'id'>) {
  const id = crypto.randomUUID()
  change([{ ...input, id }, ...topics])
  return id
}

export function updateMockTopic(id: string, input: Partial<GrammarTopic>) {
  change(
    topics.map((topic) => (topic.id === id ? { ...topic, ...input } : topic)),
  )
}
