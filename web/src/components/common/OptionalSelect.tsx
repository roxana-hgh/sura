import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type Props<Value extends string> = {
  id?: string
  'aria-invalid'?: true
  'aria-describedby'?: string
  'aria-label'?: string
  value: Value | null
  onChange: (value: Value | null) => void
  options: { value: Value; label: string }[]
  /** Name of the first option, when it is not "Not set" */
  emptyLabel?: string
  className?: string
}

/** A select whose first option clears the choice (null). */
export function OptionalSelect<Value extends string>({
  value,
  onChange,
  options,
  emptyLabel,
  className,
  ...controlProps
}: Props<Value>) {
  const { t } = useTranslation()
  const items = [
    { value: null, label: emptyLabel ?? t('common.notSet') },
    ...options,
  ]

  return (
    <Select items={items} value={value} onValueChange={onChange}>
      <SelectTrigger
        {...controlProps}
        className={cn('w-full md:h-11', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value ?? 'none'} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
