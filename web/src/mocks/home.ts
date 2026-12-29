// Temporary Home data. Replaced by the API in Phase 3 (captures) and 6 (reviews).
export const dueItems = [
  'get around to',
  'subtle',
  'used to',
  'make up for',
  'on the fence',
  'thorough',
  'look forward to',
  'reluctant',
  'heavy rain',
  'as long as',
  'figure out',
  'wary of',
]

export type CaptureStatus = 'pendingReview' | 'processing' | 'failed'

export const latestCaptures: {
  id: string
  text: string
  status: CaptureStatus
}[] = [
  {
    id: '1',
    text: "I've been meaning to get around to reading that book.",
    status: 'pendingReview',
  },
  { id: '2', text: 'It slipped my mind.', status: 'pendingReview' },
  {
    id: '3',
    text: 'She talked me into joining the course.',
    status: 'processing',
  },
  { id: '4', text: 'Better late than never.', status: 'failed' },
]
