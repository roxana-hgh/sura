import { useState } from 'react'
import { Pencil, Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { CategoryDialog } from '@/components/common/CategoryDialog'
import { ChoiceChip } from '@/components/common/ChoiceChip'
import { OptionalSelect } from '@/components/common/OptionalSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { ScrollRow } from '@/components/common/ScrollRow'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { categoryColorClasses } from '@/lib/category-colors'
import { cefrLevels } from '@/lib/profile-options'
import { useGrammarActions } from '../hooks/use-grammar'
import {
  matchesSearch,
  uncategorized,
  type GrammarCategory,
  type GrammarTopicSummary,
} from '../lib/grammar'
import { GrammarCard } from './GrammarCard'

type Props = { topics: GrammarTopicSummary[]; categories: GrammarCategory[] }

// Round and icon-only on phones, with a touch area of 40px
const smallAction =
  'relative text-muted-foreground max-md:size-8 max-md:px-0 max-md:after:absolute max-md:after:-inset-1'

/** The list of topics with its search and filters */
export function GrammarLibrary({ topics, categories }: Props) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const actions = useGrammarActions()

  // In the address, so going back from a topic keeps the same filters
  const [params, setParams] = useSearchParams()
  const chosen = params.get('category')
  const level = cefrLevels.find((name) => name === params.get('level')) ?? null
  const hasUncategorized = topics.some((topic) => topic.categoryId === null)
  const category = categories.find(({ id }) => id === chosen)
  // "All" when the address has a category that does not exist
  const filter =
    category?.id ??
    (chosen === uncategorized && hasUncategorized ? uncategorized : null)

  function choose(name: 'category' | 'level', value: string | null) {
    setParams(
      (old) => {
        const next = new URLSearchParams(old)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  // The chip counts follow the search and the level, so they always match what
  // a chip shows
  const found = topics.filter(
    (topic) =>
      matchesSearch(topic, query) && (level === null || topic.level === level),
  )
  const inCategory = (id: string | null) =>
    found.filter((topic) => topic.categoryId === id)
  const visible =
    filter === null
      ? found
      : inCategory(filter === uncategorized ? null : filter)

  function emptyMessage() {
    if (visible.length > 0) return null
    if (topics.length === 0) return t('grammar.empty')
    if (!query.trim() && level === null) return t('grammar.emptyCategory')
    return t('grammar.noMatch')
  }

  return (
    <div className="@container">
      <PageHeader
        title={t('pages.grammar.title')}
        description={t('pages.grammar.description')}
        action={
          <Button
            nativeButton={false}
            render={
              <Link
                to={{
                  pathname: '/grammar/new',
                  // The new topic starts in the category that is open
                  search: category ? `category=${category.id}` : '',
                }}
              />
            }
          >
            <Plus aria-hidden="true" />
            {t('grammar.add')}
          </Button>
        }
      />

      <div className="mt-3 flex gap-2 md:mt-5">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            dir="auto"
            autoComplete="off"
            aria-label={t('grammar.search')}
            placeholder={t('grammar.search')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="bg-card ps-10.5 md:h-11 md:ps-10.5 dark:bg-card"
          />
        </div>
        <OptionalSelect
          aria-label={t('grammar.level')}
          emptyLabel={t('grammar.allLevels')}
          value={level}
          onChange={(value) => choose('level', value)}
          options={cefrLevels.map((value) => ({ value, label: value }))}
          className="w-32 shrink-0 bg-card dark:bg-card"
        />
      </div>

      <fieldset className="mt-2 min-w-0">
        <legend className="sr-only">{t('grammar.filter')}</legend>
        <div className="flex items-center gap-2">
          <ScrollRow
            value={filter}
            count={categories.length + (hasUncategorized ? 1 : 0)}
          >
            <ChoiceChip
              type="radio"
              name="grammar-category-filter"
              label={t('grammar.all')}
              count={found.length}
              checked={filter === null}
              onChange={() => choose('category', null)}
            />
            {categories.map(({ id, name, color }) => (
              <ChoiceChip
                key={id}
                type="radio"
                name="grammar-category-filter"
                label={name}
                dotClass={categoryColorClasses[color].dot}
                count={inCategory(id).length}
                checked={filter === id}
                onChange={() => choose('category', id)}
              />
            ))}
            {hasUncategorized && (
              <ChoiceChip
                type="radio"
                name="grammar-category-filter"
                label={t('grammar.uncategorized')}
                count={inCategory(null).length}
                checked={filter === uncategorized}
                onChange={() => choose('category', uncategorized)}
              />
            )}
          </ScrollRow>
          <div className="flex shrink-0 gap-2">
            {category && (
              <CategoryDialog
                category={category}
                categories={categories}
                deleteDescription={t('grammar.deleteCategory', {
                  count: topics.filter(
                    (topic) => topic.categoryId === category.id,
                  ).length,
                })}
                onSave={(values) => actions.updateCategory(category.id, values)}
                onDelete={async () => {
                  await actions.deleteCategory(category.id)
                  choose('category', null)
                }}
                trigger={
                  <Button
                    variant="ghost"
                    title={t('category.edit')}
                    aria-label={t('category.edit')}
                    className={`${smallAction} size-9 px-0`}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                }
              />
            )}
            <CategoryDialog
              categories={categories}
              // Open the new category, so the next topic goes into it
              onSave={async (values) => {
                const id = await actions.addCategory(values)
                setQuery('')
                setParams(
                  { category: id },
                  { replace: true, preventScrollReset: true },
                )
              }}
              trigger={
                <Button
                  variant="ghost"
                  className={`${smallAction} border-dashed border-input`}
                >
                  <Plus aria-hidden="true" />
                  <span className="max-md:sr-only">{t('category.new')}</span>
                </Button>
              }
            />
          </div>
        </div>
      </fieldset>

      <ul className="mt-3 grid gap-3.5 empty:hidden md:mt-5 @xl:grid-cols-2 @4xl:grid-cols-3">
        {visible.map((topic) => (
          <li key={topic.id} className="min-w-0">
            <GrammarCard
              topic={topic}
              category={categories.find(({ id }) => id === topic.categoryId)}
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
