import { useState, type KeyboardEvent, type SubmitEvent } from 'react'
import { ArrowUp, Inbox, MessageSquare } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { focusQuickCapture, quickCaptureId } from '../lib/focus-quick-capture'

// ask: talk to Sura, who can also save items for you. capture: the text goes to
// the Inbox as written and is sorted later. Only the UI exists for now.
const modes = [
  { id: 'ask', icon: MessageSquare },
  { id: 'capture', icon: Inbox },
] as const

// Floats at the bottom of every page. It lives in AppShell, so a draft
// survives moving between pages.
export function QuickCaptureBar() {
  const { t } = useTranslation()
  const [draft, setDraft] = useState('')
  const [mode, setMode] = useState<(typeof modes)[number]['id']>('ask')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim()) return focusQuickCapture()
    // Phase 3 sends the draft to the API. Until then, never claim it was saved.
    setSubmitted(true)
  }

  // Enter sends, Shift+Enter adds a line. isComposing: Enter is still choosing
  // a character in an input method (Chinese, Japanese, ...).
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey) return
    if (event.nativeEvent.isComposing) return
    event.preventDefault()
    event.currentTarget.form?.requestSubmit()
  }

  return (
    <div className="pointer-events-none sticky bottom-0 z-20 bg-linear-to-t from-background via-background/80 to-transparent px-3 pt-6 pb-3 md:px-4 md:pt-8">
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl md:rounded-[1.625rem] bg-card p-1.5 shadow-float ring-1 ring-primary/25 dark:ring-primary/60 transition-[box-shadow,translate] duration-200 ease-fluid focus-within:-translate-y-1 focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none md:p-2"
      >
        <p
          role="status"
          className="px-3 pt-2 pb-1 text-sm text-muted-foreground empty:hidden"
        >
          {submitted ? t('capture.notConnected') : null}
        </p>
        <textarea
          id={quickCaptureId}
          rows={1}
          aria-label={t('capture.label')}
          placeholder={t(`capture.modes.${mode}.placeholder`)}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            setSubmitted(false)
          }}
          onKeyDown={handleKeyDown}
          className="field-sizing-content block max-h-40 w-full resize-none bg-transparent px-2.5 pt-1.5 pb-3 text-sm leading-5 outline-none placeholder:text-muted-foreground md:px-3 md:pt-2 md:leading-6"
        />
        <div className="flex items-center justify-between">
          {/* Radio buttons that look like tabs: arrow keys switch the mode */}
          <fieldset className="relative grid grid-cols-2 rounded-full bg-muted p-0.5">
            <legend className="sr-only">{t('capture.modes.label')}</legend>
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-y-0.5 start-0.5 w-[calc(50%-0.125rem)] rounded-full bg-card shadow-sm dark:bg-secondary transition-transform duration-200 ease-fluid motion-reduce:transition-none',
                mode === 'capture' && 'translate-x-full rtl:-translate-x-full',
              )}
            />
            {modes.map(({ id, icon: Icon }) => (
              <label
                key={id}
                className="relative flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap text-muted-foreground select-none has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring md:px-3"
              >
                <input
                  type="radio"
                  name="capture-mode"
                  value={id}
                  checked={mode === id}
                  onChange={() => {
                    setMode(id)
                    setSubmitted(false)
                  }}
                  className="sr-only"
                />
                <Icon aria-hidden="true" className="size-3.5" />
                {t(`capture.modes.${id}.label`)}
              </label>
            ))}
          </fieldset>

          <Button
            type="submit"
            aria-label={t(`capture.modes.${mode}.submit`)}
            className="size-9"
          >
            <ArrowUp aria-hidden="true" className="size-4.5" />
          </Button>
        </div>
      </form>
      <p className="mt-2 text-center text-xs text-muted-foreground max-md:hidden">
        {t(`capture.modes.${mode}.hint`)}
      </p>
    </div>
  )
}
