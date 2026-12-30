import {
  useRef,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  joinParts,
  padPart,
  splitDate,
  toLatinDigits,
  typeDate,
} from '@/lib/date-parts'
import { cn } from '@/lib/utils'

const fields = [
  { name: 'day', width: 'w-[2em]' },
  { name: 'month', width: 'w-[2.2em]' },
  { name: 'year', width: 'w-[3.2em]' },
] as const

type Props = {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
  /** Name of the whole date, for screen readers */
  label: string
  /** "2001-01-07", '' when empty, or something like "-01-07" while typing */
  value: string
  onChange: (value: string) => void
  /** When the focus leaves the whole date, not when it moves between parts */
  onBlur?: () => void
  /** The day input, so a form can focus the date when it has an error */
  ref?: Ref<HTMLInputElement>
  /** For autofill, for example "bday" gives "bday-day" */
  autoComplete?: string
  className?: string
}

/** A date typed as day, month and year, without a click between them. */
export function DateInput({
  id,
  label,
  value,
  onChange,
  onBlur,
  ref,
  autoComplete,
  className,
  ...ariaProps
}: Props) {
  const { t } = useTranslation()
  const group = useRef<HTMLDivElement>(null)
  const parts = splitDate(value)

  function focusPart(index: number) {
    group.current?.querySelectorAll('input')[index]?.focus()
  }

  function setPart(index: number, part: string) {
    onChange(joinParts(parts.with(index, part) as typeof parts))
  }

  function handleChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    const text = event.target.value
    const { inputType = '' } = event.nativeEvent as InputEvent
    // While deleting, "17" to "7" must not turn into "07" and jump ahead
    if (inputType.startsWith('delete')) {
      setPart(index, toLatinDigits(text).replace(/\D/g, ''))
      return
    }
    const typed = typeDate(parts, index, text)
    // Focus first: leaving a part also calls onChange, and this one must win
    if (typed.index !== index) focusPart(typed.index)
    onChange(joinParts(typed.parts))
  }

  function handleKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    const { selectionStart, selectionEnd, value: text } = event.currentTarget
    const atStart = selectionStart === 0
    const atEnd = selectionEnd === text.length

    if (event.key === 'Enter') {
      // Before the form is sent
      padOnLeave(index, text)
    } else if (
      (event.key === 'Backspace' && !text) ||
      (event.key === 'ArrowLeft' && atStart)
    ) {
      if (index === 0) return
      event.preventDefault()
      focusPart(index - 1)
    } else if (event.key === 'ArrowRight' && atEnd) {
      event.preventDefault()
      focusPart(index + 1)
    }
  }

  function padOnLeave(index: number, text: string) {
    const padded = padPart(text, index)
    if (padded !== text) setPart(index, padded)
  }

  function handleGroupBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.()
  }

  // The empty space of the pill belongs to the date too
  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target instanceof HTMLInputElement) return
    event.preventDefault()
    const firstEmpty = parts.findIndex((part) => !part)
    focusPart(firstEmpty === -1 ? 0 : firstEmpty)
  }

  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      // The order of the parts stays the same in right-to-left languages
      dir="ltr"
      onBlur={handleGroupBlur}
      onMouseDown={handleMouseDown}
      // The same look as Input
      className={cn(
        'flex h-10 w-full min-w-0 cursor-text items-center rounded-full border border-input px-3.5 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 md:px-4 dark:bg-input/30 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40',
        className,
      )}
    >
      {fields.map(({ name, width }, index) => (
        <span key={name} className="contents">
          {index > 0 && (
            <span aria-hidden="true" className="me-2 text-muted-foreground">
              /
            </span>
          )}
          <input
            {...ariaProps}
            id={index === 0 ? id : undefined}
            ref={index === 0 ? ref : undefined}
            type="text"
            inputMode="numeric"
            autoComplete={autoComplete && `${autoComplete}-${name}`}
            aria-label={t(`date.${name}`)}
            placeholder={t(`date.${name}Placeholder`)}
            value={parts[index]}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onFocus={(event) => event.target.select()}
            onBlur={(event) => padOnLeave(index, event.target.value)}
            className={cn(
              'bg-transparent tabular-nums outline-none placeholder:text-muted-foreground',
              width,
            )}
          />
        </span>
      ))}
    </div>
  )
}
