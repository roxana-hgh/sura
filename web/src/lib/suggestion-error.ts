import { errorCode, errorStatus } from '@/lib/api'

/** The i18n key of the message for a suggestion that failed */
export function suggestionErrorKey(error: unknown) {
  if (errorCode(error) === 'AI_DAILY_LIMIT_REACHED') {
    return 'fill.dailyLimitReached'
  }
  return errorStatus(error) === 429 ? 'fill.limitReached' : 'fill.failed'
}
