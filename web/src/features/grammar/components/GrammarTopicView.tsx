import { useTranslation } from 'react-i18next'
import { CategoryTags } from '@/components/common/CategoryTags'
import { Panel } from '@/components/common/Panel'
import { RichTextView } from '@/components/common/RichText'
import type { GrammarCategory, GrammarTopic } from '../lib/grammar'
import { GrammarExamples } from './GrammarExamples'
import { LevelBadge } from './LevelBadge'

type Props = { topic: GrammarTopic; category?: GrammarCategory }

/** One topic to read. A part without content does not show. */
export function GrammarTopicView({ topic, category }: Props) {
  const { t } = useTranslation()
  const { title, summary, level, explanation, patterns, usages, examples } =
    topic
  const isEmpty =
    !explanation &&
    patterns.length === 0 &&
    usages.length === 0 &&
    examples.length === 0

  return (
    <article className="@container space-y-3.5">
      <header className="pb-1.5">
        <h1
          dir="auto"
          className="font-heading text-2xl font-bold tracking-tight wrap-break-word"
        >
          {title}
        </h1>
        {summary && (
          <p
            dir="auto"
            className="mt-1 text-section wrap-break-word text-muted-foreground"
          >
            {summary}
          </p>
        )}
        {(level || category) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {level && <LevelBadge level={level} />}
            <CategoryTags categories={category ? [category] : []} />
          </div>
        )}
      </header>

      {isEmpty && (
        <p className="py-12 text-center text-sm text-muted-foreground">
          {t('grammar.noDetails')}
        </p>
      )}

      {patterns.length > 0 && (
        <Panel title={t('grammar.patterns')} className="border">
          <ul className="grid gap-2 @lg:grid-cols-2">
            {patterns.map(({ label, pattern }, index) => (
              <li
                key={index}
                className="min-w-0 rounded-xl bg-muted px-3.5 py-2.5 wrap-break-word"
              >
                {label && (
                  <span
                    dir="auto"
                    className="block text-xs text-muted-foreground"
                  >
                    {label}
                  </span>
                )}
                <span
                  lang="en"
                  dir="auto"
                  className="block text-section font-medium"
                >
                  {pattern}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {explanation && (
        <Panel title={t('grammar.explanation')} className="border">
          <div className="text-sm wrap-break-word">
            <RichTextView value={explanation} />
          </div>
        </Panel>
      )}

      {usages.length > 0 && (
        <Panel title={t('grammar.usages')} className="border">
          <ul className="divide-y">
            {usages.map((usage, index) => (
              <li key={index} className="py-4 first:pt-1 last:pb-0">
                <h3
                  dir="auto"
                  className="text-sm font-semibold wrap-break-word"
                >
                  {usage.title}
                </h3>
                {usage.description && (
                  <p
                    dir="auto"
                    className="mt-0.5 text-sm wrap-break-word whitespace-pre-line text-muted-foreground"
                  >
                    {usage.description}
                  </p>
                )}
                {usage.examples.length > 0 && (
                  <div className="mt-3">
                    <GrammarExamples examples={usage.examples} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {examples.length > 0 && (
        <Panel
          // The uses above can have examples of their own
          title={t(
            usages.length > 0 ? 'grammar.moreExamples' : 'grammar.examples',
          )}
          className="border"
        >
          <GrammarExamples examples={examples} />
        </Panel>
      )}
    </article>
  )
}
