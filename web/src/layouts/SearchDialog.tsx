import { useEffect, useState, type SubmitEvent } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Search, TextQuote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { latestCaptures } from '@/mocks/home'
import { navItems } from './navigation'

const isMac = /mac|iphone|ipad/i.test(navigator.userAgent)

// Finds pages and the latest captures. Phase 3 replaces the captures with a
// real search in the API.
export function SearchDialog() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  function changeOpen(next: boolean) {
    setOpen(next)
    if (next) setQuery('')
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'k') return
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      setQuery('')
      setOpen(true)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const term = query.trim().toLowerCase()
  const results = [
    ...navItems.map(({ to, labelKey, icon }) => ({
      key: to,
      to,
      icon,
      text: t(labelKey),
    })),
    // Captures only show up once there is something to look for
    ...(term ? latestCaptures : []).map(({ id, text }) => ({
      key: id,
      to: '/inbox',
      icon: TextQuote,
      text,
    })),
  ].filter(({ text }) => text.toLowerCase().includes(term))

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!results[0]) return
    setOpen(false)
    void navigate(results[0].to)
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger
        aria-label={t('search.label')}
        className="flex size-11 items-center justify-center gap-2 rounded-full text-sm text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:size-9 lg:h-9 lg:w-64 lg:justify-start lg:border lg:bg-card lg:ps-3 lg:pe-1.5"
      >
        <Search aria-hidden="true" className="size-4.5 shrink-0 lg:size-4" />
        <span className="max-lg:hidden">{t('search.placeholder')}</span>
        <kbd className="ms-auto rounded-full bg-muted px-2 py-0.5 font-sans text-xs max-lg:hidden">
          {isMac ? '⌘ K' : 'Ctrl K'}
        </kbd>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/25 dark:bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-x-4 top-[12vh] z-50 mx-auto max-w-lg overflow-hidden rounded-2xl bg-popover shadow-float transition-[opacity,scale] duration-150 ease-fluid outline-none data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 motion-reduce:transition-none">
          <Dialog.Title className="sr-only">{t('search.label')}</Dialog.Title>
          <form
            role="search"
            onSubmit={handleSubmit}
            className="flex items-center gap-3 border-b px-4"
          >
            <Search
              aria-hidden="true"
              className="size-4 shrink-0 text-accent-foreground"
            />
            <input
              type="text"
              enterKeyHint="go"
              autoComplete="off"
              aria-label={t('search.label')}
              placeholder={t('search.placeholder')}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
            />
          </form>
          <ul className="max-h-80 overflow-y-auto p-2">
            {results.map(({ key, to, icon: Icon, text }) => (
              <li key={key}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm outline-none hover:bg-muted focus-visible:bg-accent focus-visible:text-accent-foreground md:min-h-9"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="truncate">{text}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p
            role="status"
            className="px-5 pb-5 text-sm text-muted-foreground empty:hidden"
          >
            {results.length === 0 ? t('search.empty') : null}
          </p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
