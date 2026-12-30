/** Always the same number for the same text */
function hash(text: string) {
  let value = 0
  for (const char of text) {
    value = (Math.imul(value, 31) + char.codePointAt(0)!) >>> 0
  }
  // Mixes the bits, or similar texts would get similar numbers
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b)
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b)
  return (value ^ (value >>> 16)) >>> 0
}

/**
 * One item for the whole day. Every item gets a number from its id and the
 * date, and the highest wins, so adding or deleting another item rarely
 * changes the word.
 */
export function wordOfTheDay<Item extends { id: string }>(
  items: Item[],
  today = new Date(),
): Item | undefined {
  const score = ({ id }: Item) => hash(`${today.toDateString()} ${id}`)
  return items.reduce<Item | undefined>(
    (best, item) => (!best || score(item) > score(best) ? item : best),
    undefined,
  )
}
