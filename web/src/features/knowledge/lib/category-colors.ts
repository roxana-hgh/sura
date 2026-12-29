// The colors a category can have. Values: --color-category-* in index.css.
// Full class names, because Tailwind only finds classes written out in the code.
export const categoryColorClasses = {
  red: { dot: 'bg-category-red', tint: 'bg-category-red/12' },
  orange: { dot: 'bg-category-orange', tint: 'bg-category-orange/12' },
  yellow: { dot: 'bg-category-yellow', tint: 'bg-category-yellow/12' },
  green: { dot: 'bg-category-green', tint: 'bg-category-green/12' },
  teal: { dot: 'bg-category-teal', tint: 'bg-category-teal/12' },
  blue: { dot: 'bg-category-blue', tint: 'bg-category-blue/12' },
  violet: { dot: 'bg-category-violet', tint: 'bg-category-violet/12' },
  gray: { dot: 'bg-category-gray', tint: 'bg-category-gray/12' },
} as const

export type CategoryColor = keyof typeof categoryColorClasses

export const categoryColors = Object.keys(
  categoryColorClasses,
) as CategoryColor[]
