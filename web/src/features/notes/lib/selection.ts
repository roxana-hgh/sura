import type { Node } from '@tiptap/pm/model'
import type { Editor } from '@tiptap/react'

// Longer texts do not fit as one item of My Knowledge (its term)
const maxLength = 500
// The longest sentence the API takes as context
const maxContext = 1000

/**
 * The selected words of a note, for the selection actions. Null when nothing
 * fitting is selected: no text, only spaces, a divider line, or too much.
 */
export function selectedText(editor: Editor) {
  const { from, to, empty } = editor.state.selection
  if (empty) return null
  const text = editor.state.doc.textBetween(from, to, ' ').trim()
  return text && text.length <= maxLength ? text : null
}

const sentenceEnd = /[.!?]/

/**
 * The sentence around the words from `from` to `to`, so Sura explains them as
 * they are used there. Null when they are not in one paragraph, when they are
 * the whole sentence, or when it is too long.
 */
export function sentenceAround(doc: Node, from: number, to: number) {
  const $from = doc.resolve(from)
  const $to = doc.resolve(to)
  if (!$from.sameParent($to) || !$from.parent.isTextblock) return null

  const block = $from.parent
  // A line break counts as one character, so the places stay the same
  const text = block.textBetween(0, block.content.size, '', '\n')
  let start = $from.parentOffset
  let end = $to.parentOffset

  // Back to the end of the sentence before, or a line break
  while (start > 0) {
    const char = text[start - 1]
    if (char === '\n') break
    if (/\s/.test(char) && sentenceEnd.test(text[start - 2] ?? '')) break
    start--
  }
  // Forward to the end of this sentence, with its full stop
  while (end < text.length) {
    const char = text[end]
    if (char === '\n') break
    end++
    if (sentenceEnd.test(char) && !sentenceEnd.test(text[end] ?? '')) break
  }

  const sentence = text.slice(start, end).replace(/\s+/g, ' ').trim()
  const words = doc.textBetween(from, to, ' ').trim()
  const isOnlyTheWords =
    sentence.replace(/[.!?]+$/, '') === words.replace(/[.!?]+$/, '')
  if (isOnlyTheWords || sentence.length > maxContext) return null
  return sentence
}
