import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { ChoiceChip } from '@/components/common/ChoiceChip'
import { OptionalSelect } from '@/components/common/OptionalSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { ScrollRow } from '@/components/common/ScrollRow'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { categoryColorClasses } from '@/lib/category-colors'
import { cefrLevels } from '@/lib/profile-options'
import { GrammarCard } from '../components/GrammarCard'
import { useGrammar } from '../hooks/use-grammar'
import { matchesSearch, uncategorized } from '../lib/grammar'

export function GrammarPage() {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const { topics, categories } = useGrammar()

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
    return t(topics.length === 0 ? 'grammar.empty' : 'grammar.noMatch')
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
