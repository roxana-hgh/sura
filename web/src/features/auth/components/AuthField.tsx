import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/common/FormField'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type Props = ComponentProps<'input'> & {
  label: string
  /** Shown below the input until there is an error */
  hint?: string
  error?: string
}

/** A form field with an input. Password fields get a show/hide button. */
export function AuthField({ label, hint, error, type, dir, ...props }: Props) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const ToggleIcon = visible ? EyeOff : Eye

  return (
    <FormField label={label} hint={hint} error={error}>
      {(controlProps) => (
        // dir is here, so the button stays at the end of the typed text
        <div dir={dir} className="relative">
          <Input
            {...controlProps}
            type={isPassword && visible ? 'text' : type}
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
      )}
    </FormField>
  )
}
