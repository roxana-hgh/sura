import { z } from 'zod'

export const folderSchema = z.object({
  name: z.string().trim().min(1).max(60),
})

export type FolderValues = z.infer<typeof folderSchema>
