import { useEffect, useState } from 'react'
import { Share, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  needsManualInstall,
  openInstallWindow,
  rememberClosed,
  useInstallPrompt,
  wasClosedRecently,
} from '../lib/install-prompt'

const delayMs = 4000

/** Offers to install Sura. It slides out from under the header, and the page does not move */
export function InstallCard() {
  const { t } = useTranslation()
  const canPrompt = useInstallPrompt((state) => state.event !== null)
  const [isManual] = useState(needsManualInstall)
  const [step, setStep] = useState<'waiting' | 'open' | 'closing' | 'closed'>(
    () => (wasClosedRecently() ? 'closed' : 'waiting'),
  )

  useEffect(() => {
    if (step !== 'waiting') return
    const timer = setTimeout(() => setStep('open'), delayMs)
    return () => clearTimeout(timer)
  }, [step])

  const isVisible = step === 'open' || step === 'closing'
  // While closing, the event is already used, but the card still slides away
  if (!isVisible || (step === 'open' && !canPrompt && !isManual)) return null

  function close() {
    rememberClosed()
    setStep('closing')
  }

  return (
    <div className="pointer-events-none sticky top-14 z-20 h-0 px-3">
      <section
        // The message of the Inbox goes below this card
        data-install-card
        aria-label={t('install.title')}
        onAnimationEnd={(event) => {
          // Not the animations of the buttons inside
          if (event.target === event.currentTarget && step === 'closing')
            setStep('closed')
        }}
        className={cn(
          'mx-auto mt-3 flex w-full max-w-sm items-center gap-3 rounded-2xl bg-popover p-3 text-popover-foreground shadow-float ease-fluid fill-mode-both motion-reduce:slide-in-from-top-0 motion-reduce:slide-out-to-top-0',
          step === 'open'
            ? 'pointer-events-auto animate-in duration-500 fade-in-0 slide-in-from-top-24'
            : 'animate-out duration-300 fade-out-0 slide-out-to-top-24',
        )}
      >
        <img src="/icons/icon-192.png" alt="" className="size-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t('install.title')}</p>
          <p className="text-xs text-pretty text-muted-foreground">
            {isManual ? (
              <>
                <Share
                  aria-hidden="true"
                  className="me-1 inline size-3.5 align-text-bottom"
                />
                {t('install.manual')}
              </>
            ) : (
              t('install.description')
            )}
          </p>
        </div>
        {!isManual && (
          <Button
            className="h-8"
            onClick={() => {
              // "Cancel" in the window of the browser also counts as closed
              close()
              void openInstallWindow()
            }}
          >
            {t('install.action')}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('common.close')}
          onClick={close}
          className="-ms-1 size-8 shrink-0 text-muted-foreground"
        >
          <X aria-hidden="true" />
        </Button>
      </section>
    </div>
  )
}
