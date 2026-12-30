import { SheetTrigger } from '@/components/ui/sheet'
import type { KnowledgeCategory, KnowledgeItem } from '../lib/knowledge'
import type { ItemValues } from '../schemas/item.schema'
import { CategoryTags } from '@/components/common/CategoryTags'
import { ItemSheet } from './ItemSheet'

type Props = {
  item: KnowledgeItem
  /** All categories, for the edit form */
  categories: KnowledgeCategory[]
  onUpdate: (values: ItemValues) => Promise<void>
  onDelete: () => Promise<void>
}

// The term is the only strong text. Everything that explains it is gray and
// sits below the line. A click anywhere on the card opens the item.
export function KnowledgeCard({ item, categories, onUpdate, onDelete }: Props) {
  const example = item.examples[0]?.text
  const hasDetails = item.meaning || item.translation || example

  return (
    <article className="relative flex h-full min-w-0 flex-col rounded-2xl border bg-card p-4.5 transition-colors hover:border-muted-foreground/40 has-focus-visible:ring-2 has-focus-visible:ring-ring">
      <h2
        lang="en"
        className="font-heading text-heading font-bold tracking-tight wrap-break-word"
      >
        <ItemSheet
          item={item}
          categories={categories}
          onUpdate={onUpdate}
          onDelete={onDelete}
          trigger={
            // after: stretches the button over the whole card
            <SheetTrigger
              dir="auto"
              className="block w-full min-w-0 cursor-pointer text-start wrap-break-word outline-none after:absolute after:inset-0 after:rounded-2xl"
            >
              {item.term}
            </SheetTrigger>
          }
        />
      </h2>
      {hasDetails && (
        <div className="mt-3 space-y-2 border-t pt-3 text-sm text-muted-foreground">
          {item.meaning && (
            <p lang="en" dir="auto" className="line-clamp-3">
              {item.meaning}
            </p>
          )}
          {item.translation && (
            <p dir="auto" className="line-clamp-2">
              {item.translation}
            </p>
          )}
          {example && (
            <p lang="en" dir="auto" className="line-clamp-2 italic">
              {example}
            </p>
          )}
        </div>
      )}
      <CategoryTags
        categories={categories.filter(({ id }) =>
          item.categoryIds.includes(id),
        )}
        className="mt-auto pt-4"
      />
    </article>
  )
}
