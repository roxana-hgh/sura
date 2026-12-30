import { z } from 'zod'

// A Tiptap document with only the nodes and marks that the small editor of the
// web app can make (web/src/features/knowledge/components/RichText.tsx).
// Anything else is refused, and unknown attributes are dropped.

/** Of the document as JSON text. The web app has the same limit. */
const maxLength = 30_000

const inlineSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('text'),
    text: z.string().min(1),
    marks: z
      .array(z.object({ type: z.enum(['bold', 'italic', 'underline']) }))
      .optional(),
  }),
  z.object({ type: z.literal('hardBreak') }),
])

const paragraphSchema = z.object({
  type: z.literal('paragraph'),
  content: z.array(inlineSchema).optional(),
})

const listItemSchema = z.object({
  type: z.literal('listItem'),
  // Starts with a paragraph, and can have a list inside
  get content() {
    return z.tuple([paragraphSchema], blockSchema)
  },
})

const blockSchema = z.discriminatedUnion('type', [
  paragraphSchema,
  z.object({
    type: z.literal('bulletList'),
    content: z.array(listItemSchema).min(1),
  }),
  z.object({
    type: z.literal('orderedList'),
    attrs: z.object({ start: z.int().min(0) }).optional(),
    content: z.array(listItemSchema).min(1),
  }),
])

const documentSchema = z.object({
  type: z.literal('doc'),
  content: z.array(blockSchema).min(1),
})

export const richTextSchema = z
  .unknown()
  .refine((value) => JSON.stringify(value).length <= maxLength)
  .pipe(documentSchema)
