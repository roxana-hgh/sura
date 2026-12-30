/** The longest term that the API accepts */
export const maxTermLength = 500

/** The term of an item is one line. The capture keeps its line breaks. */
export function toTerm(text: string) {
  return text.trim().replace(/\s+/g, ' ')
}
