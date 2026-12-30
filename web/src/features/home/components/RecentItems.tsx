import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Panel } from '@/components/common/Panel'
import { SheetTrigger } from '@/components/ui/sheet'
import { CategoryTags } from '@/features/knowledge/components/CategoryTags'
import {
  useKnowledge,
  useKnowledgeActions,
} from '@/features/knowledge/hooks/use-knowledge'
import { KnowledgeStatus } from './KnowledgeStatus'
import { PanelLink } from './PanelLink'

// Brings the text editor with it, so it loads after the page
const ItemSheet = lazy(() =>
  import('@/features/knowledge/components/ItemSheet').then((module) => ({
    default: module.ItemSheet,
  })),
)

const shown = 5

type Props = { className?: string }

export function RecentItems({ className }: Props) {
  const { t } = useTranslation()
  const { items, categories, isError, retry } = useKnowledge()
  const actions = useKnowledgeActions()

  function content() {
    if (!items || !categories) {
      return <KnowledgeStatus isError={isError} onRetry={retry} />
    }
    if (items.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">
          {t('home.recent.empty')}
        </p>
      )
    }
    return (
      // The API sends the newest first
      <ul className="@container -mx-2.5 -mb-2">
        {items.slice(0, shown).map((item) => (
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

  return (
    <Panel
      title={t('home.recent.title')}
      className={className}
      action={<PanelLink to="/knowledge">{t('home.recent.open')}</PanelLink>}
    >
      {content()}
    </Panel>
  )
}
