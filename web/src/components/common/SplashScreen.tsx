import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import logoMark from '@/assets/brand/logo-mark.webp'
import { holdSplash, releaseSplash } from '@/lib/splash'

/**
 * The whole screen while the app starts. The logo appears only when it is slow.
 * In the installed app, the burgundy splash covers it until the first page shows.
 */
export function SplashScreen() {
  const { t } = useTranslation()

  useEffect(() => {
    holdSplash()
    return releaseSplash
  }, [])

  return (
    <div role="status" className="grid min-h-svh place-items-center">
      <span className="sr-only">{t('common.loading')}</span>
      <img
        src={logoMark}
        alt=""
        className="size-12 animate-in object-contain delay-500 duration-300 fill-mode-both fade-in-0"
      />
    </div>
  )
}
