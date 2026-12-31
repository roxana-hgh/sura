import { z } from 'zod'
import { CefrLevel } from '../../generated/prisma/enums.js'
import { smallRichTextSchema } from '../../lib/rich-text.js'
import { optionalText } from '../../lib/schemas.js'

// The limits are the same as in the form of the web app (topic.schema.ts)

export const idSchema = z.uuid()

const patternSchema = z.object({
  label: optionalText(60),
  pattern: z.string().trim().min(1).max(300),
})

const exampleSchema = z.object({
  text: z.string().trim().min(1).max(1000),
  wrong: optionalText(1000),
  translation: optionalText(1000),
  note: optionalText(2000),
})

const examplesSchema = z.array(exampleSchema).max(50)

export const topicSchema = z.object({
  title: z.string().trim().min(1).max(200),
  summary: optionalText(300),
  level: z.enum(CefrLevel).nullish(),
  categoryId: idSchema.nullish(),
  explanation: smallRichTextSchema(30_000).nullish(),
  patterns: z.array(patternSchema).max(20),
  // The examples of a use are inside it, so they never need its id
  usages: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        description: optionalText(2000),
        examples: examplesSchema,
      }),
    )
    .max(20),
  // Those that belong to no use
  examples: examplesSchema,
})

// Only the title is needed to ask for a suggestion
export const suggestionSchema = topicSchema.pick({ title: true })

// Words of the user, for example selected in a note, and their sentence
export const identifySchema = z.object({
  text: z.string().trim().min(1).max(500),
  context: z.string().trim().min(1).max(1000).optional(),
})

export type TopicInput = z.infer<typeof topicSchema>
