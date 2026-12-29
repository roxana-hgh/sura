import { useEffect, useState, type SubmitEvent } from 'react'
import { Search, TextQuote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger
        aria-label={t('search.label')}
        className="flex size-11 items-center justify-center gap-2 rounded-full text-sm text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:size-9 lg:h-9 lg:w-64 lg:justify-start lg:border lg:bg-card lg:ps-3 lg:pe-1.5"
      >
        <Search aria-hidden="true" className="size-4.5 shrink-0 lg:size-4" />
        <span className="max-lg:hidden">{t('search.placeholder')}</span>
        <kbd className="ms-auto rounded-full bg-muted px-2 py-0.5 font-sans text-xs max-lg:hidden">
          {isMac ? '⌘ K' : 'Ctrl K'}
        </kbd>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
      >
        <DialogTitle className="sr-only">{t('search.label')}</DialogTitle>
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
      </DialogContent>
    </Dialog>
  )
}
