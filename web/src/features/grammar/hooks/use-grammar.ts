import type { CategoryValues } from '@/lib/category.schema'
import * as mocks from '@/mocks/grammar-store'
import { topicFromValues, type TopicValues } from '../schemas/topic.schema'

// The only place that knows where the data comes from. The API replaces the
// mocks here.

export function useGrammar() {
  return mocks.useMockGrammar()
}

/** Each function rejects when it fails. */
export function useGrammarActions() {
  return {
    /** Returns the id of the new topic */
    async addTopic(values: TopicValues) {
      return mocks.createMockTopic(topicFromValues(values))
    },
    async updateTopic(id: string, values: TopicValues) {
      mocks.updateMockTopic(id, topicFromValues(values))
    },
    async deleteTopic(id: string) {
      mocks.deleteMockTopic(id)
    },
    /** Returns the id of the new category */
    async addCategory(values: CategoryValues) {
      return mocks.createMockCategory(values)
    },
    async updateCategory(id: string, values: CategoryValues) {
      mocks.updateMockCategory(id, values)
    },
    /** Its topics stay. They only lose this category. */
    async deleteCategory(id: string) {
      mocks.deleteMockCategory(id)
    },
  }
}
