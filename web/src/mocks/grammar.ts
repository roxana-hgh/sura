import type {
  GrammarCategory,
  GrammarExample,
  GrammarTopic,
} from '@/features/grammar/lib/grammar'
import type { RichTextNode } from '@/lib/rich-text'

// Temporary data, until the Grammar page is connected to the API.
export const grammarCategories: GrammarCategory[] = [
  { id: 'tenses', name: 'Tenses', color: 'blue' },
  { id: 'conditionals', name: 'Conditionals', color: 'violet' },
  { id: 'modals', name: 'Modals', color: 'orange' },
  { id: 'articles', name: 'Articles', color: 'teal' },
]

function example(
  text: string,
  details: Partial<GrammarExample> = {},
): GrammarExample {
  return { text, wrong: null, translation: null, note: null, ...details }
}

/** One paragraph */
function richText(parts: (string | { bold: string })[]): RichTextNode {
  return {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: parts.map((part) =>
          typeof part === 'string'
            ? { type: 'text', text: part }
            : { type: 'text', text: part.bold, marks: [{ type: 'bold' }] },
        ),
      },
    ],
  }
}

export const grammarTopics: GrammarTopic[] = [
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
    explanation: richText([
      'Use it when the result or the experience matters now, not the exact time. With a finished time such as ',
      { bold: 'yesterday' },
      ' or ',
      { bold: 'in 2019' },
      ', use the past simple.',
    ]),
    usages: [
      {
        title: 'Life experiences',
        description:
          'Something happened at some time in your life. When is not important.',
        examples: [
          example('I have been to Istanbul twice.', {
            translation: 'من دو بار به استانبول رفته‌ام.',
          }),
          example('Have you ever eaten sushi?'),
        ],
      },
      {
        title: 'Recent events',
        description: 'Often with just, already or yet.',
        examples: [
          example('She has just left the office.', {
            note: '“Just” goes between have / has and the verb.',
          }),
        ],
      },
      {
        title: 'Unfinished time',
        description:
          'It started in the past and is still true. Often with for or since.',
        examples: [
          example('I have lived here since 2020.', {
            wrong: 'I live here since 2020.',
            translation: 'از سال ۲۰۲۰ اینجا زندگی می‌کنم.',
          }),
        ],
      },
    ],
    examples: [
      example('I saw him yesterday.', {
        wrong: 'I have seen him yesterday.',
        note: '“Yesterday” is a finished time, so the past simple is needed.',
      }),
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
    explanation: richText([
      'The past form does not mean the past here. It shows that the situation is not real.',
    ]),
    usages: [
      {
        title: 'Imaginary situations',
        description: null,
        examples: [
          example('If I had more time, I would travel more.', {
            wrong: 'If I would have more time, I would travel more.',
            note: 'No “would” in the if clause.',
          }),
        ],
      },
      {
        title: 'Advice',
        description: 'With “If I were you”.',
        examples: [example('If I were you, I would talk to her.')],
      },
    ],
    examples: [],
  },
  {
    id: 'past-modals',
    title: 'Must have, might have, can’t have',
    summary: 'How sure you are about something in the past.',
    level: 'B2',
    categoryId: 'modals',
    patterns: [{ label: null, pattern: 'modal + have + V3' }],
    explanation: null,
    usages: [],
    examples: [
      example('He must have forgotten. He is never late.'),
      example('She might have missed the bus.'),
      example('They can’t have seen us. It was too dark.'),
    ],
  },
  {
    id: 'a-an-the',
    title: 'A, an, the or no article',
    summary: 'Which article a noun needs, and when it needs none.',
    level: 'A2',
    categoryId: 'articles',
    patterns: [],
    explanation: null,
    usages: [],
    examples: [],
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
    explanation: null,
    usages: [],
    examples: [],
  },
  // Only a title: everything else is optional
  {
    id: 'reported-speech',
    title: 'Reported speech',
    summary: null,
    level: null,
    categoryId: null,
    patterns: [],
    explanation: null,
    usages: [],
    examples: [],
  },
]
