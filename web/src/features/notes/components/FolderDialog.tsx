import { useState, type ReactElement, type ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { errorStatus } from '@/lib/api'
import type { NoteFolder } from '../lib/notes'
import { folderSchema, type FolderValues } from '../schemas/folder.schema'

type Props = {
  /** The button that opens it */
  trigger: ReactElement
  /** The folder to edit. Without it, the form makes a new one */
  folder?: NoteFolder
  /** When it rejects, the form stays open and shows an error */
  onSave: (values: FolderValues) => Promise<void>
  onDelete?: () => Promise<void>
}

/** The small form for a new folder, or for renaming and deleting one */
export function FolderDialog({ trigger, folder, onSave, onDelete }: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      {/* Near the top, so the phone keyboard does not cover it */}
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] translate-y-0 max-md:gap-3 max-md:p-4"
      >
        <DialogHeader>
          <DialogTitle>
            {t(folder ? 'notes.folder.edit' : 'notes.folder.new')}
          </DialogTitle>
        </DialogHeader>
        {/* Unmounts when the dialog closes, so it always starts fresh */}
        <FolderForm
          folder={folder}
          onSave={async (values) => {
            await onSave(values)
            setOpen(false)
          }}
        >
          {folder && onDelete && (
            <ConfirmDialog
              trigger={
                <Button
                  variant="ghost"
                  className="-ms-3 me-auto text-destructive hover:text-destructive max-md:px-3"
                >
                  {t('common.delete')}
                </Button>
              }
              title={t('notes.folder.deleteTitle', { name: folder.name })}
              description={t('notes.folder.deleteDescription')}
              confirmLabel={t('notes.folder.delete')}
              onConfirm={async () => {
                await onDelete()
                setOpen(false)
              }}
            />
          )}
        </FolderForm>
      </DialogContent>
    </Dialog>
  )
}

type FormProps = Pick<Props, 'folder' | 'onSave'> & {
  /** Shown at the start of the button row */
  children?: ReactNode
}

function FolderForm({ folder, onSave, children }: FormProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FolderValues>({
    resolver: zodResolver(folderSchema),
    defaultValues: { name: folder?.name ?? '' },
  })

  async function onSubmit(values: FolderValues) {
    try {
      await onSave(values)
    } catch (error) {
      if (errorStatus(error) === 409) {
        setError('name', { type: 'taken' }, { shouldFocus: true })
      } else {
        setError('root', { type: 'failed' })
      }
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 md:gap-5"
    >
      <FormField
        label={t('notes.folder.name')}
        error={
          errors.name &&
          t(
            errors.name.type === 'taken'
              ? 'notes.folder.nameTaken'
              : 'notes.folder.nameInvalid',
          )
        }
      >
        {(props) => (
          <Input
            dir="auto"
            autoComplete="off"
            className="md:h-11"
            {...props}
            {...register('name')}
          />
        )}
      </FormField>
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {errors.root && t('common.saveFailed')}
      </p>
      <DialogFooter>
        {children}
        <DialogClose
          render={<Button variant="ghost" className="max-md:px-3" />}
        >
          {t('common.cancel')}
        </DialogClose>
        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting
            ? t('common.saving')
            : t(folder ? 'common.save' : 'notes.folder.submit')}
        </Button>
      </DialogFooter>
    </form>
  )
}
