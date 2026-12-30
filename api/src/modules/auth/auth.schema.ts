import { z } from 'zod'
import { CefrLevel, Gender } from '../../generated/prisma/enums.js'

// The parts of the profile that the user can edit. Better Auth runs these
// checks when it creates or updates a user. The email is not one of them.

export const nameSchema = z.string().trim().min(1).max(100)

// "1995-03-21": a day without a time, so time zones cannot move it.
// null clears the field.
export const birthDateSchema = z.iso
  .date()
  .refine((date) => date >= '1900-01-01', 'Date is too early')
  // Checked on every call, because "today" changes while the server runs
  .refine(
    (date) => date <= new Date().toISOString().slice(0, 10),
    'Date is in the future',
  )
  .nullable()

export const genderSchema = z.enum(Gender).nullable()

export const levelSchema = z.enum(CefrLevel).nullable()
