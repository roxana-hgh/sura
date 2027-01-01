import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type KeyboardEvent,
  type SubmitEvent,
} from 'react'
import { ArrowUp, Inbox, Sparkles, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SuraWaiting } from '@/components/common/SuraWaiting'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAddCapture } from '../hooks/use-captures'
import { maxCaptureLength } from '../lib/captures-api'
import { focusQuickCapture, quickCaptureId } from '../lib/focus-quick-capture'
import { maxTermLength, toTerm } from '../lib/to-term'

// Not needed until something is sent
const SuggestionCard = lazy(() =>
  import('@/features/knowledge/components/SuggestionCard').then((module) => ({
    default: module.SuggestionCard,
  })),
)

// sura: AI prepares an item, and the user confirms it. inbox: the text goes to
// the Inbox as written, and the user sorts it there.
const modes = [
  { id: 'sura', icon: Sparkles },
  { id: 'inbox', icon: Inbox },
] as const

/** How long "Saved" stays. Other messages wait for the user. */
const savedMessageMs = 4000

// Floats at the bottom of every page. It lives in AppShell, so a draft
// survives moving between pages.
export function QuickCaptureBar() {
  const { t } = useTranslation()
  const [draft, setDraft] = useState('')
  const [mode, setMode] = useState<(typeof modes)[number]['id']>('sura')
  const [status, setStatus] = useState<
    'tooLong' | 'saved' | 'savedToInbox' | 'inboxFailed' | null
  >(null)
  const addCapture = useAddCapture()
  // The last text that did not reach the Inbox. Trying again uses the same id:
  // maybe only the answer got lost, and then nothing is saved twice.
  const [unsent, setUnsent] = useState<{ id: string; text: string } | null>(
    null,
  )
  // The text that Sura is preparing, shown in the card above the bar
  const [term, setTerm] = useState<string | null>(null)

  useEffect(() => {
    if (status !== 'saved' && status !== 'savedToInbox') return
    const timer = setTimeout(() => setStatus(null), savedMessageMs)
    return () => clearTimeout(timer)
  }, [status])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim()) return focusQuickCapture()
    if (mode === 'inbox') return saveToInbox()
    const text = toTerm(draft)
    if (text.length > maxTermLength) return setStatus('tooLong')
    setStatus(null)
    setTerm(text)
  }

  function saveToInbox() {
    if (addCapture.isPending) return
    if (draft.length > maxCaptureLength) return setStatus('tooLong')
    const capture =
      unsent?.text === draft ? unsent : { id: crypto.randomUUID(), text: draft }
    setStatus(null)
    addCapture.mutate(capture, {
      onSuccess: () => {
        setUnsent(null)
        // Maybe the next text is already there
        setDraft((text) => (text === capture.text ? '' : text))
        setStatus('savedToInbox')
      },
      onError: () => {
        setUnsent(capture)
        setStatus('inboxFailed')
      },
    })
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
      {term !== null && (
        <Suspense
          fallback={
            <SuraWaiting className="pointer-events-auto mx-auto mb-3 w-full max-w-2xl rounded-2xl bg-card shadow-float ring-1 ring-primary/25 dark:ring-primary/60" />
          }
        >
          <div className="pointer-events-auto mx-auto mb-3 w-full max-w-2xl">
            <SuggestionCard
              // A new text starts with a new card
              key={term}
              term={term}
              // The draft stays, so it can be changed and sent again
              onDiscard={() => {
                setTerm(null)
                focusQuickCapture()
              }}
              onSaved={() => {
                setTerm(null)
                // Maybe the next text is already there
                setDraft((text) => (toTerm(text) === term ? '' : text))
                setStatus('saved')
                focusQuickCapture()
              }}
            />
          </div>
        </Suspense>
      )}
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl md:rounded-[1.625rem] bg-card p-1.5 shadow-float ring-1 ring-primary/25 dark:ring-primary/60 transition-[box-shadow,translate] duration-200 ease-fluid focus-within:-translate-y-1 focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none md:p-2"
      >
        <div className="flex items-start justify-between gap-2">
          {/* Stays in the page, so screen readers announce the change */}
          <p
            role="status"
            className="px-3 pt-2 pb-1 text-sm text-muted-foreground empty:hidden"
          >
            {status &&
              t(`capture.${status}`, {
                max: mode === 'inbox' ? maxCaptureLength : maxTermLength,
              })}
          </p>
          {status && (
            <Button
              variant="ghost"
              size="icon-sm"
              title={t('common.close')}
              aria-label={t('common.close')}
              className="mt-1 me-1 text-muted-foreground"
              onClick={() => {
                setStatus(null)
                focusQuickCapture()
              }}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
        <textarea
          id={quickCaptureId}
          rows={1}
          aria-label={t('capture.label')}
          placeholder={t(`capture.modes.${mode}.placeholder`)}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            setStatus(null)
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
                mode === 'inbox' && 'translate-x-full rtl:-translate-x-full',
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
                    setStatus(null)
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
            isLoading={addCapture.isPending}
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
