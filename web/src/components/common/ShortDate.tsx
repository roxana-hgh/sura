import { useTranslation } from 'react-i18next'

type Props = { value: string; className?: string }

/** "Dec 30", with the year when it is not this year */
export function ShortDate({ value, className }: Props) {
  const { i18n } = useTranslation()
  const date = new Date(value)
  const isThisYear = date.getFullYear() === new Date().getFullYear()

  return (
    <time dateTime={value} className={className}>
      {new Intl.DateTimeFormat(i18n.language, {
        day: 'numeric',
        month: 'short',
        year: isThisYear ? undefined : 'numeric',
      }).format(date)}
    </time>
  )
}
