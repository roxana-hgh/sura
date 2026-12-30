import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChoiceChip } from '@/components/common/ChoiceChip'
import { ScrollRow } from '@/components/common/ScrollRow'
import { categoryColorClasses } from '../lib/category-colors'
import {
  uncategorized,
  type KnowledgeCategory,
  type KnowledgeItem,
} from '../lib/knowledge'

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
          <ChoiceChip
            type="radio"
            name="category-filter"
            label={t('knowledge.all')}
            count={items.length}
            checked={value === null}
            onChange={() => onChange(null)}
          />
          {categories.map(({ id, name, color }) => (
            <ChoiceChip
              key={id}
              type="radio"
              name="category-filter"
              label={name}
              dotClass={categoryColorClasses[color].dot}
              count={
                items.filter((item) => item.categoryIds.includes(id)).length
              }
              checked={value === id}
              onChange={() => onChange(id)}
            />
          ))}
          {hasUncategorized && (
            <ChoiceChip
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
