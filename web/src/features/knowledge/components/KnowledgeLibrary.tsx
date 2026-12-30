import { useState } from 'react'
import { Pencil, Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AddItemSheet } from './AddItemSheet'
import { CategoryDialog } from './CategoryDialog'
import { CategoryFilter } from './CategoryFilter'
import { KnowledgeCard } from './KnowledgeCard'
import { useKnowledgeActions } from '../hooks/use-knowledge'
import {
  matchesSearch,
  uncategorized,
  type KnowledgeCategory,
  type KnowledgeItem,
} from '../lib/knowledge'

// Round and icon-only on phones, with a touch area of 40px
const smallAction =
  'relative text-muted-foreground max-md:size-8 max-md:px-0 max-md:after:absolute max-md:after:-inset-1'

type Props = { items: KnowledgeItem[]; categories: KnowledgeCategory[] }

/** The whole page, once the data is there: search, filter and cards */
export function KnowledgeLibrary({ items, categories }: Props) {
  const { t } = useTranslation()
  const actions = useKnowledgeActions()
  const [query, setQuery] = useState('')
  // Home links here with a category already chosen
  const { state } = useLocation() as { state: { categoryId?: string } | null }
  const [chosen, setChosen] = useState(state?.categoryId ?? null)

  const category = categories.find(({ id }) => id === chosen)
  const hasUncategorized = items.some((item) => item.categoryIds.length === 0)
  // Back to "All" when the chosen chip is gone, for example after deleting it
  const filter =
    category?.id ??
    (chosen === uncategorized && hasUncategorized ? uncategorized : null)

  // The chip counts follow the search, so they always match what a chip shows
  const found = items.filter((item) => matchesSearch(item, query))
  const visible = found.filter((item) => {
    if (filter === null) return true
    if (filter === uncategorized) return item.categoryIds.length === 0
    return item.categoryIds.includes(filter)
  })

  function show(nextFilter: string | null) {
    setQuery('')
    setChosen(nextFilter)
  }

  function emptyMessage() {
    if (visible.length > 0) return null
    if (items.length === 0) return t('knowledge.empty')
    if (!query.trim()) return t('knowledge.emptyCategory')
    return t('knowledge.noMatch')
  }

  return (
    <div className="@container">
      <PageHeader
        title={t('pages.knowledge.title')}
        description={t('pages.knowledge.description')}
        action={
          <AddItemSheet
            categories={categories}
            defaultCategoryIds={category ? [category.id] : []}
            onCreate={async (values) => {
              await actions.addItem(values)
              // Clear the filters, or the new item could be hidden
              show(null)
            }}
          />
        }
      />

      <div className="relative mt-3 md:mt-5">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          dir="auto"
          autoComplete="off"
          aria-label={t('knowledge.search')}
          placeholder={t('knowledge.search')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="bg-card px-10.5 md:h-11 md:px-10.5 dark:bg-card"
        />
      </div>

      <div className="mt-2">
        <CategoryFilter
          categories={categories}
          items={found}
          hasUncategorized={hasUncategorized}
          value={filter}
          onChange={setChosen}
          action={
            <div className="flex shrink-0 gap-2">
              {category && (
                <CategoryDialog
                  category={category}
                  categories={categories}
                  itemCount={
                    items.filter((item) =>
                      item.categoryIds.includes(category.id),
                    ).length
                  }
                  onSave={(values) =>
                    actions.updateCategory(category.id, values)
                  }
                  onDelete={() => actions.deleteCategory(category.id)}
                  trigger={
                    <Button
                      variant="ghost"
                      title={t('knowledge.category.edit')}
                      aria-label={t('knowledge.category.edit')}
                      className={`${smallAction} size-9 px-0`}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                  }
                />
              )}
              <CategoryDialog
                categories={categories}
                // Open the new category, so the next "Add" goes into it
                onSave={async (values) =>
                  show(await actions.addCategory(values))
                }
                trigger={
                  <Button
                    variant="ghost"
                    className={`${smallAction} border-dashed border-input`}
                  >
                    <Plus aria-hidden="true" />
                    <span className="max-md:sr-only">
                      {t('knowledge.category.new')}
                    </span>
                  </Button>
                }
              />
            </div>
          }
        />
      </div>

      <ul className="mt-3 grid gap-3.5 empty:hidden md:mt-5 @xl:grid-cols-2 @4xl:grid-cols-3">
        {visible.map((item) => (
          <li key={item.id} className="min-w-0">
            <KnowledgeCard
              item={item}
              categories={categories}
              onUpdate={(values) => actions.updateItem(item.id, values)}
              onDelete={() => actions.deleteItem(item.id)}
            />
          </li>
        ))}
      </ul>
      <p
        role="status"
        className="py-12 text-center text-sm text-muted-foreground empty:hidden"
      >
        {emptyMessage()}
      </p>
    </div>
  )
}
