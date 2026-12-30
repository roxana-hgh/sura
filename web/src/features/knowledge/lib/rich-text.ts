/** A Tiptap document, or one part of it */
export type RichTextNode = {
  type: string
  attrs?: Record<string, unknown>
  marks?: { type: string }[]
  text?: string
  content?: RichTextNode[]
}

/** The same limit as in the API */
const maxLength = 30_000

export function isTooLong(document: RichTextNode | null) {
  return JSON.stringify(document).length > maxLength
}

/** Only the words, for example to search in them */
export function plainText(node: RichTextNode): string {
  if (node.text !== undefined) return node.text
  if (node.type === 'hardBreak') return '\n'
  const parts = node.content?.map(plainText) ?? []
  // The parts of a paragraph are one text, the rest are separate lines
  return parts.join(node.type === 'paragraph' ? '' : '\n')
}
