import { z } from 'zod'

// Checks the Tiptap documents of the two editors in the web app: the small one
// (components/common/RichText.tsx) and the full one of the notes
// (features/notes/lib/note-extensions.ts). Other nodes and marks are refused,
// and unknown attributes are dropped. A new tool there must be added here too.

const textColors = ['red', 'orange', 'green', 'blue', 'violet', 'gray'] as const
const highlightColors = ['yellow', 'green', 'blue', 'pink', 'orange'] as const

const markSchema = z.discriminatedUnion('type', [
  z.object({ type: z.enum(['bold', 'italic', 'underline', 'strike']) }),
  z.object({
    type: z.literal('link'),
    // Never javascript: or data:
    attrs: z.object({
      href: z
        .string()
        .max(2000)
        .regex(/^(https?:|mailto:)/i),
    }),
  }),
  z.object({
    type: z.literal('textColor'),
    attrs: z.object({ color: z.enum(textColors) }),
  }),
  z.object({
    type: z.literal('highlight'),
    attrs: z.object({ color: z.enum(highlightColors) }),
  }),
  // Words of a note saved as an item of My Knowledge. Only the id: the web app
  // looks it up in the user's own items, so a deleted one is plain text again
  z.object({
    type: z.literal('knowledgeLink'),
    attrs: z.object({ itemId: z.uuid() }),
  }),
  // The same for a grammar topic
  z.object({
    type: z.literal('grammarLink'),
    attrs: z.object({ topicId: z.uuid() }),
  }),
])

const inlineSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('text'),
    text: z.string().min(1),
    marks: z.array(markSchema).optional(),
  }),
  z.object({ type: z.literal('hardBreak') }),
])

const textAlign = z.enum(['start', 'center', 'end']).nullish()

const paragraphSchema = z.object({
  type: z.literal('paragraph'),
  attrs: z.object({ textAlign }).optional(),
  content: z.array(inlineSchema).optional(),
})

const listItemSchema = z.object({
  type: z.literal('listItem'),
  // Starts with a paragraph, and can have other blocks after it
  get content() {
    return z.tuple([paragraphSchema], blockSchema)
  },
})

const taskItemSchema = z.object({
  type: z.literal('taskItem'),
  attrs: z.object({ checked: z.boolean() }),
  get content() {
    return z.tuple([paragraphSchema], blockSchema)
  },
})

const blockSchema = z.discriminatedUnion('type', [
  paragraphSchema,
  z.object({
    type: z.literal('heading'),
    attrs: z.object({ level: z.int().min(1).max(3), textAlign }),
    content: z.array(inlineSchema).optional(),
  }),
  z.object({
    type: z.literal('bulletList'),
    content: z.array(listItemSchema).min(1),
  }),
  z.object({
    type: z.literal('orderedList'),
    // A pasted list can start anywhere
    attrs: z.object({ start: z.int().catch(1) }).optional(),
    content: z.array(listItemSchema).min(1),
  }),
  z.object({
    type: z.literal('taskList'),
    content: z.array(taskItemSchema).min(1),
  }),
  z.object({
    type: z.literal('blockquote'),
    get content() {
      return z.array(blockSchema).min(1)
    },
  }),
  z.object({ type: z.literal('horizontalRule') }),
  z.object({
    type: z.literal('details'),
    attrs: z.object({ open: z.boolean() }).optional(),
    get content() {
      return z.tuple([detailsSummarySchema, detailsContentSchema])
    },
  }),
])

const detailsSummarySchema = z.object({
  type: z.literal('detailsSummary'),
  content: z.array(inlineSchema).optional(),
})

const detailsContentSchema = z.object({
  type: z.literal('detailsContent'),
  get content() {
    return z.array(blockSchema).min(1)
  },
})

const documentSchema = z.object({
  type: z.literal('doc'),
  content: z.array(blockSchema).min(1),
})

export type RichText = z.infer<typeof documentSchema>

type AnyNode = {
  type: string
  text?: string
  marks?: { type: string }[]
  content?: AnyNode[]
}

/** The full editor. maxLength is for the document as JSON text. */
export const richTextSchema = (maxLength: number) =>
  z
    .unknown()
    .refine((value) => JSON.stringify(value).length <= maxLength)
    .pipe(documentSchema)

const smallNodes = new Set([
  'doc',
  'paragraph',
  'text',
  'hardBreak',
  'bulletList',
  'orderedList',
  'listItem',
])
const smallMarks = new Set(['bold', 'italic', 'underline'])

function isSmall({ type, marks = [], content = [] }: AnyNode): boolean {
  return (
    smallNodes.has(type) &&
    marks.every((mark) => smallMarks.has(mark.type)) &&
    content.every(isSmall)
  )
}

/** The small editor, with only the main tools */
export const smallRichTextSchema = (maxLength: number) =>
  richTextSchema(maxLength).refine((value) => isSmall(value))

const textBlocks = new Set(['paragraph', 'heading', 'detailsSummary'])

/** Only the words, one line for each block of text */
export function plainText({ type, text, content = [] }: AnyNode): string {
  if (text !== undefined) return text
  if (type === 'hardBreak') return '\n'
  return content.map(plainText).join(textBlocks.has(type) ? '' : '\n')
}
