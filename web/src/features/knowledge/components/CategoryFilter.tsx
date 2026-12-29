import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  uncategorized,
  type KnowledgeCategory,
  type KnowledgeItem,
} from '../lib/knowledge'
import { CategoryChip } from './CategoryChip'
import { ScrollRow } from './ScrollRow'

type Props = {
  categories: KnowledgeCategory[]
  items: KnowledgeItem[]
  /** Shows a chip for the items without a category */
  hasUncategorized: boolean
  /** A category id, uncategorized, or null for all */
  value: string | null
  onChange: (value: string | null) => void
  /** Stays in place after the chips, also when they scroll */
  action: ReactNode
}

export function CategoryFilter({
  categories,
  items,
  hasUncategorized,
  value,
  onChange,
  action,
}: Props) {
  const { t } = useTranslation()

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{t('knowledge.filter')}</legend>
      <div className="flex items-center gap-2">
        <ScrollRow
          value={value}
          count={categories.length + (hasUncategorized ? 1 : 0)}
        >
          <CategoryChip
            type="radio"
            name="category-filter"
            label={t('knowledge.all')}
            count={items.length}
            checked={value === null}
            onChange={() => onChange(null)}
          />
          {categories.map(({ id, name, color }) => (
            <CategoryChip
              key={id}
              type="radio"
              name="category-filter"
              label={name}
              color={color}
              count={
                items.filter((item) => item.categoryIds.includes(id)).length
              }
              checked={value === id}
              onChange={() => onChange(id)}
            />
          ))}
          {hasUncategorized && (
            <CategoryChip
              type="radio"
              name="category-filter"
              label={t('knowledge.uncategorized')}
              count={
                items.filter((item) => item.categoryIds.length === 0).length
              }
              checked={value === uncategorized}
              onChange={() => onChange(uncategorized)}
            />
          )}
        </ScrollRow>
        {action}
      </div>
    </fieldset>
  )
}
