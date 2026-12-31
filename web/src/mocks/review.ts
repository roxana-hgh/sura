import type { ReviewCard } from '@/features/review/lib/review-session'

// Temporary data. Replaced by /api/reviews.
export const reviewCards: ReviewCard[] = [
  {
    id: '1',
    term: 'get around to',
    pronunciation: null,
    meaning: 'To finally do something you have wanted to do for a while.',
    translation: 'بالاخره وقت کردن برای کاری',
    examples: [
      {
        text: "I've been meaning to get around to reading that book.",
        translation: 'مدت‌هاست می‌خواهم وقت کنم و آن کتاب را بخوانم.',
        note: null,
      },
      {
        text: 'She never got around to calling him back.',
        translation: null,
        note: null,
      },
    ],
  },
  {
    id: '2',
    term: 'reluctant',
    pronunciation: '/rɪˈlʌktənt/',
    meaning: 'Not willing to do something, so doing it slowly or not at all.',
    translation: 'بی‌میل',
    examples: [
      {
        text: 'He was reluctant to ask for help.',
        translation: null,
        note: null,
      },
    ],
  },
  // Only a translation
  {
    id: '3',
    term: 'on the fence',
    pronunciation: null,
    meaning: null,
    translation: 'مردد، دو دل',
    examples: [],
  },
  // A long sentence
  {
    id: '4',
    term: 'The more I practice speaking, the less I worry about making mistakes.',
    pronunciation: null,
    meaning: 'Practice makes the fear of mistakes smaller.',
    translation: null,
    examples: [],
  },
]
