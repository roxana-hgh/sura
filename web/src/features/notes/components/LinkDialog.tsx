import { useState, type SubmitEvent } from 'react'
import { useEditorState, type Editor } from '@tiptap/react'
import { ExternalLink, Link } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EditorButton } from '@/components/common/EditorButton'
import { FormField } from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { isAllowedLink } from '../lib/note-extensions'

/** Adds a link to the selected text, or changes, opens or removes one */
export function LinkDialog({ editor }: { editor: Editor }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const current = useEditorState({
    editor,
    selector: ({ editor }) =>
      (editor.getAttributes('link').href ?? '') as string,
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <EditorButton
            label={t('editor.link')}
            aria-pressed={current !== ''}
          />
        }
      >
        <Link aria-hidden="true" />
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] translate-y-0 max-md:p-4"
        // Back to the text, where the selection still is
        finalFocus={() => editor.view.dom}
      >
        <DialogHeader>
          <DialogTitle>{t('editor.link')}</DialogTitle>
        </DialogHeader>
        {/* Unmounts when the dialog closes, so it always starts fresh */}
        <LinkForm
          current={current}
          onSave={(href) => {
            const link = { type: 'link', attrs: { href } }
            if (current || !editor.state.selection.empty) {
              editor.chain().extendMarkRange('link').setLink({ href }).run()
            } else {
              // Nothing is selected: the address itself becomes the text
              editor
                .chain()
                .insertContent({ type: 'text', text: href, marks: [link] })
                .run()
            }
            setOpen(false)
          }}
          onRemove={() => {
            editor.chain().extendMarkRange('link').unsetLink().run()
            setOpen(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

/** People type "example.com" or an email address, without the first part */
function completeLink(text: string) {
  const url = text.trim()
  if (/^[a-z][a-z\d+.-]*:(?!\d)/i.test(url)) return url
  return /^[^\s/@]+@[^\s/@]+$/.test(url) ? `mailto:${url}` : `https://${url}`
}

type FormProps = {
  current: string
  onSave: (href: string) => void
  onRemove: () => void
}

function LinkForm({ current, onSave, onRemove }: FormProps) {
  const { t } = useTranslation()
  const [url, setUrl] = useState(current)
  const [invalid, setInvalid] = useState(false)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const href = completeLink(url)
    if (!url.trim() || !isAllowedLink(href) || !URL.canParse(href)) {
      setInvalid(true)
      return
    }
    onSave(href)
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField
        label={t('editor.linkUrl')}
        error={invalid ? t('editor.linkInvalid') : undefined}
      >
        {(props) => (
          <Input
            type="url"
            dir="ltr"
            autoComplete="off"
            placeholder="https://"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value)
              setInvalid(false)
            }}
            {...props}
          />
        )}
      </FormField>
      <DialogFooter>
        {current && (
          <>
            <Button
              variant="ghost"
              className="-ms-3 text-destructive hover:text-destructive max-md:px-3"
              onClick={onRemove}
            >
              {t('editor.linkRemove')}
            </Button>
            <Button
              variant="ghost"
              className="me-auto max-md:px-3"
              nativeButton={false}
              render={
                <a href={current} target="_blank" rel="noopener noreferrer" />
              }
            >
              <ExternalLink aria-hidden="true" />
              {t('editor.linkOpen')}
            </Button>
          </>
        )}
        <Button type="submit">{t('editor.linkSave')}</Button>
      </DialogFooter>
    </form>
  )
}
