import { useTranslation } from 'react-i18next'
import type { CefrLevel } from '@/lib/profile-options'

export function LevelBadge({ level }: { level: CefrLevel }) {
  const { t } = useTranslation()

  return (
    <span
      title={t(`levels.${level}`)}
      className="shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground"
    >
      <span className="sr-only">{t('grammar.level')} </span>
      {level}
    </span>
  )
}
