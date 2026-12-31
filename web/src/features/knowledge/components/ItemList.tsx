import { lazy, Suspense } from 'react'
import { CategoryTags } from '@/components/common/CategoryTags'
import { SheetTrigger } from '@/components/ui/sheet'
import { useKnowledgeActions } from '../hooks/use-knowledge'
import type { KnowledgeCategory, KnowledgeItem } from '../lib/knowledge'

// Brings the text editor with it, so it loads after the page
const ItemSheet = lazy(() =>
  import('./ItemSheet').then((module) => ({ default: module.ItemSheet })),
)

type Props = {
  items: KnowledgeItem[]
  /** All categories, for the tags and the edit form */
  categories: KnowledgeCategory[]
}

/** Short rows inside a Panel. A click opens the item. */
export function ItemList({ items, categories }: Props) {
  const actions = useKnowledgeActions()

  return (
    <ul className="@container -mx-2.5 -mb-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="relative flex items-center gap-4 rounded-xl px-2.5 py-2 transition-colors hover:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring has-[button:active]:bg-secondary"
        >
          <div className="min-w-0 flex-1">
            <h3
              lang="en"
              className="font-heading text-section font-semibold tracking-tight"
            >
              <Suspense
                fallback={
                  <span dir="auto" className="block truncate">
                    {item.term}
                  </span>
                }
              >
                <ItemSheet
                  item={item}
                  categories={categories}
                  onUpdate={(values) => actions.updateItem(item.id, values)}
                  onDelete={() => actions.deleteItem(item.id)}
                  trigger={
                    // after: stretches the button over the whole row
                    <SheetTrigger
                      dir="auto"
                      className="block w-full truncate text-start outline-none after:absolute after:inset-0"
                    >
                      {item.term}
                    </SheetTrigger>
                  }
                />
              </Suspense>
            </h3>
            {/* w-fit: a Persian meaning stays below its term */}
            <p
              dir="auto"
              className="w-fit max-w-full truncate text-sm text-muted-foreground empty:hidden"
            >
              {item.meaning ?? item.translation}
            </p>
          </div>
          {/* Only the first one, so every row stays on one line */}
          <CategoryTags
            categories={categories
              .filter(({ id }) => item.categoryIds.includes(id))
              .slice(0, 1)}
            className="max-w-40 shrink-0 @max-md:hidden"
          />
        </li>
      ))}
    </ul>
  )
}
