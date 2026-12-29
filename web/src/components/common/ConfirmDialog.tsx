import { useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

type Props = {
  /** The button that opens it */
  trigger: ReactElement
  title: ReactNode
  description: string
  confirmLabel: string
  /** The dialog closes when it is done, and shows an error when it fails */
  onConfirm: () => Promise<void>
}

/** Asks before something is deleted. A click outside does not close it. */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  onConfirm,
}: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'busy' | 'failed'>('idle')
  const busy = status === 'busy'

  function changeOpen(next: boolean) {
    if (busy) return
    setOpen(next)
    setStatus('idle')
  }

  async function confirm() {
    setStatus('busy')
    try {
      await onConfirm()
      setOpen(false)
      setStatus('idle')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <p role="alert" className="text-sm text-destructive empty:hidden">
          {status === 'failed' && t('common.deleteFailed')}
        </p>
        <AlertDialogFooter>
          <AlertDialogCancel
            variant="ghost"
            className="max-md:h-11"
            disabled={busy}
          >
            {t('common.cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            className="max-md:h-11"
            disabled={busy}
            onClick={confirm}
          >
            {busy ? t('common.deleting') : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
