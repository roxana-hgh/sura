import { grammarCategories } from '@/mocks/grammar'
import {
  createMockTopic,
  updateMockTopic,
  useMockTopics,
} from '@/mocks/grammar-store'
import { topicFromValues, type TopicValues } from '../schemas/topic.schema'

// The only place that knows where the data comes from. The API replaces the
// mocks here.

export function useGrammar() {
  return { topics: useMockTopics(), categories: grammarCategories }
}

/** Each function rejects when it fails. */
export function useGrammarActions() {
  return {
    /** Returns the id of the new topic */
    async addTopic(values: TopicValues) {
      return createMockTopic({
        ...topicFromValues(values),
        usages: [],
        examples: [],
      })
    },
    /** The uses and examples are not in the form yet, so they stay */
    async updateTopic(id: string, values: TopicValues) {
      updateMockTopic(id, topicFromValues(values))
    },
  }
}
