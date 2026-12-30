import { useId, type ReactNode } from 'react'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { cn } from '@/lib/utils'

type ControlProps = {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

type Props = {
  label: string
  /** Shown below the control until there is an error */
  hint?: string
  error?: string
  /** Draws the control with the props that link it to its label and note */
  children: (props: ControlProps) => ReactNode
}

// The padding of Input, so the label and notes start where the typed text does.
// At the edge of a pill they would look shifted outwards.
const textInset = 'px-3.5 md:px-4'

/** One labelled control of a form, made of the shadcn field parts. */
export function FormField({ label, hint, error, children }: Props) {
  const id = useId()
  const noteId = `${id}-note`

  return (
    <Field className="gap-1.5">
      <FieldLabel
        htmlFor={id}
        className={cn('max-md:text-xs', textInset)}
        // The browser does this for inputs, but not for the rich text editor
        onClick={() => document.getElementById(id)?.focus()}
      >
        {label}
      </FieldLabel>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? noteId : undefined,
      })}
      {error ? (
        <FieldError id={noteId} className={cn('text-xs', textInset)}>
          {error}
        </FieldError>
      ) : (
        hint && (
          <FieldDescription id={noteId} className={cn('text-xs', textInset)}>
            {hint}
          </FieldDescription>
        )
      )}
    </Field>
  )
}
