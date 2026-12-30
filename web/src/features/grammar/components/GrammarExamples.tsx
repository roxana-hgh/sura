import { Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { GrammarExample } from '../lib/grammar'

export function GrammarExamples({ examples }: { examples: GrammarExample[] }) {
  const { t } = useTranslation()

  return (
    <ul className="space-y-3 text-sm wrap-break-word">
      {examples.map(({ text, wrong, translation, note }, index) => (
        <li key={index} className="space-y-0.5 border-s-2 ps-3">
          {/* A common mistake: the wrong sentence, then the correct one */}
          {wrong && (
            <p className="flex gap-1.5 text-muted-foreground">
              <X
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-destructive"
              />
              <span className="sr-only">{t('grammar.wrong')}</span>
              <span
                lang="en"
                dir="auto"
                className="min-w-0 flex-1 whitespace-pre-line line-through"
              >
                {wrong}
              </span>
            </p>
          )}
          <p className="flex gap-1.5">
            {wrong && (
              <>
                <Check
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-category-green"
                />
                <span className="sr-only">{t('grammar.correct')}</span>
              </>
            )}
            <span
              lang="en"
              dir="auto"
              className="min-w-0 flex-1 whitespace-pre-line"
            >
              {text}
            </span>
          </p>
          {/* w-fit: a short Persian text stays near its sentence */}
          {translation && (
            <p
              dir="auto"
              className="w-fit whitespace-pre-line text-muted-foreground"
            >
              {translation}
            </p>
          )}
          {note && (
            <p
              dir="auto"
              className="w-fit text-xs whitespace-pre-line text-muted-foreground"
            >
              {note}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
