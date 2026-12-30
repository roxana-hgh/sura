import { z } from 'zod'
import {
  CategoryColor,
  CefrLevel,
  KnowledgeType,
  PartOfSpeech,
} from '../../generated/prisma/enums.js'
import { smallRichTextSchema } from '../../lib/rich-text.js'

export const idSchema = z.uuid()

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(40),
  color: z.enum(CategoryColor),
})

// An empty text field is stored as null
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((text) => text || null)

const exampleSchema = z.object({
  text: z.string().trim().min(1).max(1000),
  translation: optionalText(1000),
  note: optionalText(2000),
})

export const itemSchema = z.object({
  term: z.string().trim().min(1).max(500),
  meaning: optionalText(5000),
  translation: optionalText(5000),
  explanation: smallRichTextSchema(30_000).nullish(),
  examples: z.array(exampleSchema).max(50),
  type: z.enum(KnowledgeType).nullish(),
  partOfSpeech: z.enum(PartOfSpeech).nullish(),
  pronunciation: optionalText(200),
  level: z.enum(CefrLevel).nullish(),
  // Without duplicates
  categoryIds: z
    .array(idSchema)
    .max(100)
    .transform((ids) => [...new Set(ids)]),
})

// A new item can be made from a text in the Inbox
export const newItemSchema = itemSchema.extend({
  captureId: idSchema.optional(),
})

// Only the term is needed to ask for a suggestion
export const suggestionSchema = itemSchema.pick({ term: true })

export type CategoryInput = z.infer<typeof categorySchema>
export type ItemInput = z.infer<typeof itemSchema>
export type NewItemInput = z.infer<typeof newItemSchema>
