import { useMutation } from '@tanstack/react-query'
import type { UseFormReturn } from 'react-hook-form'
import type { TopicInput } from '../lib/grammar'
import { suggestTopic } from '../lib/grammar-api'
import {
  hasContent,
  valuesFromTopic,
  type TopicValues,
} from '../schemas/topic.schema'

/**
 * Asks the AI about the title and fills the fields that are still empty.
 * Nothing is saved. The result has the names of the filled fields.
 */
export function useFillWithSura(form: UseFormReturn<TopicValues>) {
  return useMutation({
    mutationFn: async (title: string) =>
      fillEmptyFields(form, await suggestTopic(title)),
  })
}

/** What the user wrote, also while waiting for the AI, always stays. */
function fillEmptyFields(
  { getValues, setValue }: UseFormReturn<TopicValues>,
  suggestion: Omit<TopicInput, 'title'>,
) {
  const values = getValues()
  const suggested = valuesFromTopic({ ...suggestion, title: '' })
  const filled: (keyof TopicValues)[] = []

  function fill<
    Name extends 'summary' | 'level' | 'categoryId' | 'explanation',
  >(name: Name, isEmpty: boolean) {
    if (isEmpty && suggested[name]) set(name, suggested[name])
  }
  function set(...[name, value]: Parameters<typeof setValue>) {
    // Dirty, so leaving the page asks first
    setValue(name, value, { shouldDirty: true })
    filled.push(name as keyof TopicValues)
  }

  fill('summary', !values.summary.trim())
  fill('level', values.level === null)
  fill('categoryId', values.categoryId === null)
  fill('explanation', values.explanation === null)

  const patterns = fillPatterns(values.patterns, suggestion.patterns)
  if (patterns) set('patterns', patterns)

  const hasUsages = values.usages.some(
    ({ title, description, examples }) =>
      (title + description).trim() || examples.some(hasContent),
  )
  if (!hasUsages && suggested.usages.length > 0) {
    set('usages', suggested.usages)
  }
  if (!values.examples.some(hasContent) && suggested.examples.length > 0) {
    set('examples', suggested.examples)
  }
  return filled
}

/** The new rows, or null when nothing changes */
function fillPatterns(
  rows: TopicValues['patterns'],
  suggested: TopicInput['patterns'],
) {
  if (rows.every(({ label, pattern }) => !(label + pattern).trim())) {
    return suggested.length > 0
      ? suggested.map(({ label, pattern }) => ({ label: label ?? '', pattern }))
      : null
  }

  // The user can name the rows first, for example "Question"
  const name = (label: string | null) => (label ?? '').trim().toLowerCase()
  let changed = false
  const next = rows.map((row) => {
    if (row.pattern.trim() || !name(row.label)) return row
    const match = suggested.find(({ label }) => name(label) === name(row.label))
    if (!match) return row
    changed = true
    return { ...row, pattern: match.pattern }
  })
  return changed ? next : null
}
