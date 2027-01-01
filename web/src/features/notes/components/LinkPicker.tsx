import { useState } from 'react'
import { Link2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { Input } from '@/components/ui/input'

type Props<T> = {
  /** Text of the button that opens it */
  label: string
  title: string
  searchLabel: string
  /** Shown when there is nothing to choose from */
  emptyText: string
  /** Undefined while they load */
  records: T[] | undefined
  /** Set when they could not be loaded */
  problem?: { text: string; onRetry: () => void }
  matches: (record: T, query: string) => boolean
  /** The two lines of a row. The second one can be empty */
  describe: (record: T) => [name: string, detail: string | null]
  /** Ids of the linked records */
  chosen: string[]
  onChange: (ids: string[]) => void
}

/** A linked item or topic under the title: quiet, so the text stays first */
export const linkChipClass =
  'flex h-8 max-w-48 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:h-7 [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground'

/** A button and the dialog where the user chooses what a note is linked to */
export function LinkPicker<T extends { id: string }>({
  label,
  title,
  ...listProps
}: Props<T>) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 text-xs font-normal text-muted-foreground max-md:h-8"
          />
        }
      >
        <Link2 aria-hidden="true" />
        {label}
      </DialogTrigger>
      <DialogContent className="top-[12vh] translate-y-0 max-md:p-4">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <PickerList {...listProps} />
      </DialogContent>
    </Dialog>
  )
}

function PickerList<T extends { id: string }>({
  searchLabel,
  emptyText,
  records,
  problem,
  matches,
  describe,
  chosen,
  onChange,
}: Omit<Props<T>, 'label' | 'title'>) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  // The linked ones first. Fixed while it is open, so no row jumps on a click.
  const [first] = useState(chosen)
  const found = (records ?? [])
    .filter((record) => matches(record, query))
    .sort((a, b) => Number(first.includes(b.id)) - Number(first.includes(a.id)))

  function toggle(id: string) {
    onChange(
      chosen.includes(id)
        ? chosen.filter((other) => other !== id)
        : [...chosen, id],
    )
  }

  return (
    <div className="min-w-0">
      <Input
        type="search"
        dir="auto"
        autoComplete="off"
        aria-label={searchLabel}
        placeholder={searchLabel}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="scrollbar-slim mt-2 max-h-[45vh] overflow-y-auto">
        {found.map((record) => {
          const [name, detail] = describe(record)
          return (
            <li key={record.id}>
              <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5 hover:bg-muted has-focus-visible:bg-muted">
                <input
                  type="checkbox"
                  checked={chosen.includes(record.id)}
                  onChange={() => toggle(record.id)}
                  className="size-4 shrink-0 accent-primary outline-offset-2"
                />
                <span className="min-w-0">
                  <span dir="auto" className="block truncate font-medium">
                    {name}
                  </span>
                  {detail && (
                    <span
                      dir="auto"
                      className="block truncate text-xs text-muted-foreground"
                    >
                      {detail}
                    </span>
                  )}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
      <p
        role="status"
        className="px-3 py-4 text-sm text-muted-foreground empty:hidden"
      >
        {records &&
          found.length === 0 &&
          (records.length === 0 ? emptyText : t('search.empty'))}
      </p>
      {!records &&
        (problem ? (
          <div role="alert" className="px-3 pb-2 text-sm text-muted-foreground">
            <p className="mb-3">{problem.text}</p>
            <Button variant="secondary" onClick={problem.onRetry}>
              {t('common.retry')}
            </Button>
          </div>
        ) : (
          <p
            role="status"
            className="flex items-center gap-2 px-3 pb-2 text-sm text-muted-foreground"
          >
            <Spinner className="size-4" />
            {t('common.loading')}
          </p>
        ))}
    </div>
  )
}
