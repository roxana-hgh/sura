/** A Tiptap document, or one part of it */
export type RichTextNode = {
  type: string
  attrs?: Record<string, unknown>
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  text?: string
  content?: RichTextNode[]
}

/** maxLength is for the document as JSON text, as in the API */
export function isTooLong(document: RichTextNode | null, maxLength: number) {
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
