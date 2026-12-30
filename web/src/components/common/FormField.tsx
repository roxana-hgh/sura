import { useId, type ReactNode } from 'react'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'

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

/** One labelled control of a form, made of the shadcn field parts. */
export function FormField({ label, hint, error, children }: Props) {
  const id = useId()
  const noteId = `${id}-note`

  return (
    <Field className="gap-1.5">
      <FieldLabel htmlFor={id} className="max-md:text-xs">
        {label}
      </FieldLabel>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? noteId : undefined,
      })}
      {error ? (
        <FieldError id={noteId} className="text-xs">
          {error}
        </FieldError>
      ) : (
        hint && (
          <FieldDescription id={noteId} className="text-xs">
            {hint}
          </FieldDescription>
        )
      )}
    </Field>
  )
}
