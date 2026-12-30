import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { CategoryTags } from '@/components/common/CategoryTags'
import type { GrammarCategory, GrammarTopicSummary } from '../lib/grammar'
import { LevelBadge } from './LevelBadge'

type Props = { topic: GrammarTopicSummary; category?: GrammarCategory }

/** A click anywhere on the card opens the topic. */
export function GrammarCard({ topic, category }: Props) {
  const { t } = useTranslation()
  const { title, summary, level, patterns } = topic

  return (
    <article className="relative flex h-full min-w-0 flex-col rounded-2xl border bg-card p-4.5 transition-colors hover:border-muted-foreground/40 has-focus-visible:ring-2 has-focus-visible:ring-ring">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 flex-1 font-heading text-heading font-bold tracking-tight wrap-break-word">
          {/* after: stretches the link over the whole card */}
          <Link
            to={`/grammar/${topic.id}`}
            dir="auto"
            className="block outline-none after:absolute after:inset-0 after:rounded-2xl"
          >
            {title}
          </Link>
        </h2>
        {level && <LevelBadge level={level} />}
      </div>
      {summary && (
        <p
          dir="auto"
          className="mt-1.5 line-clamp-2 text-sm wrap-break-word text-muted-foreground"
        >
          {summary}
        </p>
      )}
      {patterns.length > 0 && (
        <ul
          aria-label={t('grammar.patterns')}
          className="mt-3 space-y-2 border-t pt-3"
        >
          {patterns.map(({ label, pattern }, index) => (
            <li key={index} className="text-sm wrap-break-word">
              {label && (
                <span
                  dir="auto"
                  className="block text-xs text-muted-foreground"
                >
                  {label}
                </span>
              )}
              <span lang="en" dir="auto" className="block font-medium">
                {pattern}
              </span>
            </li>
          ))}
        </ul>
      )}
      <CategoryTags
        categories={category ? [category] : []}
        className="mt-auto pt-4"
      />
    </article>
  )
}
