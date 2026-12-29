import { cn } from '@/lib/utils'
import { categoryColorClasses } from '../lib/category-colors'
import type { KnowledgeCategory } from '../lib/knowledge'

type Props = { categories: KnowledgeCategory[]; className?: string }

export function CategoryTags({ categories, className }: Props) {
  if (categories.length === 0) return null

  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)}>
      {categories.map(({ id, name, color }) => (
        <li
          key={id}
          className={cn(
            'flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
            categoryColorClasses[color].tint,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'size-2 shrink-0 rounded-full',
              categoryColorClasses[color].dot,
            )}
          />
          <span dir="auto" className="truncate">
            {name}
          </span>
        </li>
      ))}
    </ul>
  )
}
