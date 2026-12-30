import { useMutation } from '@tanstack/react-query'
import type { UseFormReturn } from 'react-hook-form'
import { suggestItem, type Suggestion } from '../lib/knowledge-api'
import type { ItemValues } from '../schemas/item.schema'

/**
 * Asks the AI about the term and fills the fields that are still empty.
 * Nothing is saved. The result says if any field was filled.
 */
export function useFillWithSura(form: UseFormReturn<ItemValues>) {
  return useMutation({
    mutationFn: async (term: string) =>
      fillEmptyFields(form, await suggestItem(term)),
  })
}

/** What the user wrote, also while waiting for the AI, always stays. */
function fillEmptyFields(
  { getValues, setValue }: UseFormReturn<ItemValues>,
  suggestion: Suggestion,
) {
  const values = getValues()
  let filled = false

  function fill<Name extends keyof Suggestion>(
    name: Name,
    isEmpty: boolean,
    set: (value: NonNullable<Suggestion[Name]>) => void,
  ) {
    const value = suggestion[name]
    if (!isEmpty || value === null) return
    if (Array.isArray(value) && value.length === 0) return
    set(value)
    filled = true
  }

  fill('meaning', !values.meaning.trim(), (value) => setValue('meaning', value))
  fill('translation', !values.translation.trim(), (value) =>
    setValue('translation', value),
  )
  fill('pronunciation', !values.pronunciation.trim(), (value) =>
    setValue('pronunciation', value),
  )
  fill('type', values.type === null, (value) => setValue('type', value))
  fill('partOfSpeech', values.partOfSpeech === null, (value) =>
    setValue('partOfSpeech', value),
  )
  fill('level', values.level === null, (value) => setValue('level', value))
  fill('categoryIds', values.categoryIds.length === 0, (value) =>
    setValue('categoryIds', value),
  )
  fill(
    'examples',
    values.examples.every(
      ({ text, translation, note }) => !(text + translation + note).trim(),
    ),
    (value) =>
      setValue(
        'examples',
        value.map(({ text, translation, note }) => ({
          text,
          translation: translation ?? '',
          note: note ?? '',
        })),
      ),
  )

  return filled
}
