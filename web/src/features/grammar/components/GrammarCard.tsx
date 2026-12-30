import { useTranslation } from 'react-i18next'
import { CategoryTags } from '@/components/common/CategoryTags'
import type { GrammarCategory, GrammarTopicSummary } from '../lib/grammar'

type Props = { topic: GrammarTopicSummary; category?: GrammarCategory }

export function GrammarCard({ topic, category }: Props) {
  const { t } = useTranslation()
  const { title, summary, level, patterns } = topic

  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border bg-card p-4.5">
      <div className="flex items-start justify-between gap-3">
        <h2
          dir="auto"
          className="min-w-0 font-heading text-heading font-bold tracking-tight wrap-break-word"
        >
          {title}
        </h2>
        {level && (
          <span
            title={t(`levels.${level}`)}
            className="mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground"
          >
            <span className="sr-only">{t('grammar.level')} </span>
            {level}
          </span>
        )}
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
