import { useId, useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type Props = ComponentProps<'input'> & {
  label: string
  /** Shown below the input until there is an error */
  hint?: string
  error?: string
}

/** Label, input and error text. Password fields get a show/hide button. */
export function AuthField({ label, hint, error, type, dir, ...props }: Props) {
  const { t } = useTranslation()
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const ToggleIcon = visible ? EyeOff : Eye

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {/* dir is here, so the button stays at the end of the typed text */}
      <div dir={dir} className="relative">
        <Input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          // 16px on touch screens, or iOS zooms in on focus
          className={cn(
            'h-11 bg-card pointer-coarse:text-base',
            isPassword && 'pe-12',
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={t('auth.showPassword')}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            className="absolute end-0 top-0 grid size-11 place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ToggleIcon aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={cn(
            'mt-1.5 text-xs',
            error ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {error || hint}
        </p>
      )}
    </div>
  )
}
