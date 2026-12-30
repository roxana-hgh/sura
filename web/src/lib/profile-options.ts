// The same values as the enums in api/prisma/schema.prisma.
// Labels: levels.* and genders.* in the i18n files.
export const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

export type CefrLevel = (typeof cefrLevels)[number]

export const genders = ['female', 'male', 'other'] as const
