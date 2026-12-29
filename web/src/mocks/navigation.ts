import { dueItems, latestCaptures } from './home'

// Temporary counts for the sidebar badges. Replaced by the API in Phase 3 and 6.
export const navCounts: Record<string, number> = {
  '/inbox': latestCaptures.length,
  '/review': dueItems.length,
}
