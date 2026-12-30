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
} from '@/components/ui/alert-dialog'

type Props = { onStay: () => void; onLeave: () => void }

/** Asks before the user leaves a note that could not be saved */
export function LeaveDialog({ onStay, onLeave }: Props) {
  const { t } = useTranslation()

  return (
    <AlertDialog open onOpenChange={(open) => !open && onStay()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('notes.leave.title')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('notes.leave.description')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost">
            {t('notes.leave.stay')}
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onLeave}>
            {t('notes.leave.leave')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
