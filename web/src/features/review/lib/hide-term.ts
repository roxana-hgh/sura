/**
 * Puts a blank in place of the term, so a meaning does not give the answer away.
 * Only finds the term exactly as it is written, not other forms such as "got".
 */
export function hideTerm(text: string, term: string) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
  // Whole words only: "art" stays visible in "start"
  const wholeTerm = new RegExp(
    `(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`,
    'giu',
  )
  return text.replace(wholeTerm, '____')
}
