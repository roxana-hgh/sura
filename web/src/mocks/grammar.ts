import type {
  GrammarCategory,
  GrammarTopicSummary,
} from '@/features/grammar/lib/grammar'

// Temporary data, until the Grammar page is connected to the API.
export const grammarCategories: GrammarCategory[] = [
  { id: 'tenses', name: 'Tenses', color: 'blue' },
  { id: 'conditionals', name: 'Conditionals', color: 'violet' },
  { id: 'modals', name: 'Modals', color: 'orange' },
  { id: 'articles', name: 'Articles', color: 'teal' },
]

export const grammarTopics: GrammarTopicSummary[] = [
  {
    id: 'present-perfect',
    title: 'Present perfect',
    summary: 'Connects something in the past with now.',
    level: 'B1',
    categoryId: 'tenses',
    patterns: [
      { label: 'Affirmative', pattern: 'subject + have / has + V3' },
      { label: 'Negative', pattern: 'subject + have / has + not + V3' },
      { label: 'Question', pattern: 'have / has + subject + V3?' },
    ],
  },
  {
    id: 'second-conditional',
    title: 'Second conditional',
    summary: 'Unreal or unlikely situations now or in the future.',
    level: 'B1',
    categoryId: 'conditionals',
    patterns: [
      { label: 'If clause', pattern: 'if + past simple' },
      { label: 'Main clause', pattern: 'would + verb' },
    ],
  },
  {
    id: 'past-modals',
    title: 'Must have, might have, can’t have',
    summary: 'How sure you are about something in the past.',
    level: 'B2',
    categoryId: 'modals',
    patterns: [{ label: null, pattern: 'modal + have + V3' }],
  },
  {
    id: 'a-an-the',
    title: 'A, an, the or no article',
    summary: 'Which article a noun needs, and when it needs none.',
    level: 'A2',
    categoryId: 'articles',
    patterns: [],
  },
  {
    id: 'used-to',
    title: 'Used to and be used to',
    summary: 'A past habit, or something that feels normal to you.',
    level: 'B1',
    categoryId: null,
    patterns: [
      { label: 'Past habit', pattern: 'used to + verb' },
      { label: 'Familiar', pattern: 'be used to + noun / -ing' },
    ],
  },
  // Only a title: everything else is optional
  {
    id: 'reported-speech',
    title: 'Reported speech',
    summary: null,
    level: null,
    categoryId: null,
    patterns: [],
  },
]
