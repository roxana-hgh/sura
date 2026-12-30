import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Panel } from '@/components/common/Panel'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { categoryColorClasses } from '@/features/knowledge/lib/category-colors'
import { cn } from '@/lib/utils'
import { KnowledgeStatus } from './KnowledgeStatus'

const shown = 5

type Props = { className?: string }

/** How many items there are, and the categories with the most of them */
export function LibraryOverview({ className }: Props) {
  const { t } = useTranslation()
  const { items, categories, isError, retry } = useKnowledge()

  function content() {
    if (!items || !categories) {
      return <KnowledgeStatus isError={isError} onRetry={retry} />
    }
    const biggest = categories
      .map((category) => ({
        ...category,
        count: items.filter((item) => item.categoryIds.includes(category.id))
          .length,
      }))
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, shown)

    return (
      <>
        <p className="text-sm text-muted-foreground">
          <span className="me-1 font-heading text-title font-semibold tracking-tight text-foreground tabular-nums">
            {items.length}
          </span>{' '}
          {t('home.library.total', { count: items.length })}
        </p>
        <ul className="-mx-2.5 mt-2 -mb-2 empty:hidden">
          {biggest.map(({ id, name, color, count }) => (
            <li key={id}>
              <Link
                to="/knowledge"
                // Opens the page with this category chosen
                state={{ categoryId: id }}
                className="block rounded-xl px-2.5 py-2 text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-secondary"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span dir="auto" className="min-w-0 truncate">
                    {name}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {count}
                  </span>
                </span>
                {/* Part of all items. An item can be in many categories, so
                    the bars do not add up to one whole */}
                <span
                  aria-hidden="true"
                  className="mt-1.5 block h-1 overflow-hidden rounded-full bg-secondary"
                >
                  <span
                    className={cn(
                      'block h-full rounded-full',
                      categoryColorClasses[color].dot,
                    )}
                    style={{ width: `${(count / items.length) * 100}%` }}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <Panel title={t('home.library.title')} className={className}>
      {content()}
    </Panel>
  )
}
