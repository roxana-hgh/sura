/** Day, month and year as typed, for example ['07', '1', ''] */
export type DateParts = [day: string, month: string, year: string]

const largest = [31, 12]
const yearIndex = 2

/** "2001-01-07" to parts. Also reads the unfinished values of `joinParts`. */
export function splitDate(value: string): DateParts {
  const [year = '', month = '', day = ''] = value.split('-')
  return [day, month, year]
}

/** Parts to "2001-01-07", to "-01-07" while a part is missing, or to ''. */
export function joinParts([day, month, year]: DateParts) {
  return day || month || year ? `${year}-${month}-${day}` : ''
}

/** "7" becomes "07". The year has no leading zero. */
export function padPart(part: string, index: number) {
  return index !== yearIndex && /^[1-9]$/.test(part) ? `0${part}` : part
}

/** Persian and Arabic keyboards type their own digits */
export function toLatinDigits(text: string) {
  return text
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
}

/**
 * Puts `text` into the part at `index`, one character at a time, and goes on to
 * the next part as soon as this one cannot get longer:
 * - "7" is a full day, because no day starts with 7. It becomes "07".
 * - "1" can still become 10 to 19, so it waits for a digit or a separator.
 * - "35" is not a day, so it becomes day "03" and month "05".
 *
 * Returns the new parts and the index of the part to continue in.
 */
export function typeDate(parts: DateParts, index: number, text: string) {
  const next: DateParts = [...parts]
  next[index] = ''

  function goOn() {
    next[index] = padPart(next[index], index)
    index += 1
  }

  function typeDigit(digit: string) {
    if (index === yearIndex) {
      if (next[index].length < 4) next[index] += digit
      return
    }
    // Full, so this digit starts the next part
    if (next[index].length === 2) {
      index += 1
      next[index] = ''
      typeDigit(digit)
      return
    }
    const number = Number(next[index] + digit)
    if (number > largest[index]) {
      goOn()
      next[index] = ''
      typeDigit(digit)
      return
    }
    // There is no day or month 00
    if (next[index] === '0' && digit === '0') return
    next[index] += digit
    if (next[index].length === 2 || number * 10 > largest[index]) {
      next[index] = next[index].padStart(2, '0')
    }
  }

  for (const character of toLatinDigits(text)) {
    if (/\d/.test(character)) typeDigit(character)
    // A space, slash, dot or dash after a digit ends the day or month
    else if (index !== yearIndex && Number(next[index]) > 0) {
      goOn()
      next[index] = ''
    }
  }

  if (index !== yearIndex && next[index].length === 2) index += 1
  return { parts: next, index }
}
