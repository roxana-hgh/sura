import { useState, type ReactElement, type ReactNode } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ShortDate } from '@/components/common/ShortDate'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { toTerm } from '@/features/captures/lib/to-term'
import { LinkedNotes } from '@/features/notes/components/LinkedNotes'
import type { KnowledgeCategory, KnowledgeItem } from '../lib/knowledge'
import { valuesFromItem, type ItemValues } from '../schemas/item.schema'
import { CategoryTags } from '@/components/common/CategoryTags'
import { ItemForm } from './ItemForm'
import { RichTextView } from '@/components/common/RichText'

type Props = {
  item: KnowledgeItem
  categories: KnowledgeCategory[]
  /** A SheetTrigger. Without one, the parent opens it with open */
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onUpdate: (values: ItemValues) => Promise<void>
  onDelete: () => Promise<void>
}

/** The side panel of one item: first to read it, then to edit or delete it */
export function ItemSheet({
  item,
  categories,
  trigger,
  open: openFromParent,
  onOpenChange,
  onUpdate,
  onDelete,
}: Props) {
  const { t } = useTranslation()
  const [ownOpen, setOwnOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const open = openFromParent ?? ownOpen

  function changeOpen(next: boolean) {
    ;(onOpenChange ?? setOwnOpen)(next)
    if (next) setEditing(false)
  }

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      {trigger}
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        {editing ? (
          <>
            <SheetHeader className="border-b pe-12 md:ps-5">
              <SheetTitle className="text-heading max-md:text-base font-semibold tracking-tight">
                {t('knowledge.item.editTitle')}
              </SheetTitle>
            </SheetHeader>
            <ItemForm
              categories={categories}
              defaultValues={valuesFromItem(item)}
              submitLabel={t('common.save')}
              onSubmit={async (values) => {
                await onUpdate(values)
                changeOpen(false)
              }}
            />
          </>
        ) : (
          <>
            <SheetHeader className="gap-2 border-b pe-12 md:gap-3 md:py-5 md:ps-5">
              <SheetTitle
                lang="en"
                dir="auto"
                className="text-2xl max-md:text-heading font-bold tracking-tight wrap-break-word"
              >
                {item.term}
              </SheetTitle>
              <ItemFacts item={item} />
              <CategoryTags
                categories={categories.filter(({ id }) =>
                  item.categoryIds.includes(id),
                )}
              />
            </SheetHeader>
            <ItemDetails item={item} />
            <div className="flex justify-between gap-2 border-t px-4 py-3 md:px-5">
              <ConfirmDialog
                trigger={
                  <Button
                    variant="ghost"

                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    {t('common.delete')}
                  </Button>
                }
                title={t('knowledge.item.deleteTitle', { term: item.term })}
                description={t(
                  hasOwnSource(item)
                    ? 'knowledge.item.deleteWithSource'
                    : 'knowledge.item.deleteDescription',
                )}
                confirmLabel={t('knowledge.item.delete')}
                onConfirm={onDelete}
              />
              <Button onClick={() => setEditing(true)}>
                <Pencil aria-hidden="true" />
                {t('common.edit')}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/** One quiet line below the term, for example "/rʌn/ · Word · Verb · A1" */
function ItemFacts({ item }: { item: KnowledgeItem }) {
  const { t } = useTranslation()
  const facts = [
    item.pronunciation,
    item.type && t(`knowledge.types.${item.type}`),
    item.partOfSpeech && t(`knowledge.partsOfSpeech.${item.partOfSpeech}`),
    item.level,
  ].filter(Boolean)
  if (facts.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-x-1.5 text-sm text-muted-foreground">
      {facts.map((fact, index) => (
        <li key={index} className="flex min-w-0 gap-1.5">
          {index > 0 && <span aria-hidden="true">·</span>}
          <bdi className="min-w-0 wrap-anywhere">{fact}</bdi>
        </li>
      ))}
    </ul>
  )
}

function ItemDetails({ item }: { item: KnowledgeItem }) {
  const { t } = useTranslation()
  const isEmpty =
    !item.meaning &&
    !item.translation &&
    !item.explanation &&
    item.examples.length === 0

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 scrollbar-slim overflow-y-auto p-4 md:gap-5 md:py-5 md:ps-5 pointer-fine:pe-2.5 md:pointer-fine:pe-3.5">
      {isEmpty && (
        <p className="text-muted-foreground">{t('knowledge.item.noDetails')}</p>
      )}
      {item.meaning && (
        <Detail label={t('knowledge.item.meaning')}>
          <p lang="en" dir="auto" className="whitespace-pre-line">
            {item.meaning}
          </p>
        </Detail>
      )}
      {item.translation && (
        <Detail label={t('knowledge.item.translation')}>
          <p dir="auto">{item.translation}</p>
        </Detail>
      )}
      {item.explanation && (
        <Detail label={t('knowledge.item.explanation')}>
          <RichTextView value={item.explanation} />
        </Detail>
      )}
      {item.examples.length > 0 && (
        <Detail label={t('knowledge.item.examples')}>
          <ul className="space-y-3">
            {item.examples.map(({ text, translation, note }, index) => (
              <li key={index} className="space-y-0.5 border-s-2 ps-3">
                <p lang="en" dir="auto" className="whitespace-pre-line italic">
                  {text}
                </p>
                {translation && <p dir="auto">{translation}</p>}
                {note && (
                  <p
                    dir="auto"
                    className="text-sm whitespace-pre-line text-muted-foreground"
                  >
                    {note}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Detail>
      )}
      <CaptureSource item={item} />
      <Detail label={t('knowledge.item.notes')}>
        <LinkedNotes kind="itemIds" id={item.id} />
      </Detail>
    </div>
  )
}

/** False when the text in the Inbox was only the term itself */
function hasOwnSource({ capture, term }: KnowledgeItem) {
  return capture !== null && toTerm(capture.text) !== term
}

/** Where the item comes from */
function CaptureSource({ item }: { item: KnowledgeItem }) {
  const { t } = useTranslation()
  const { capture } = item
  if (!capture || !hasOwnSource(item)) return null

  return (
    <Detail label={t('knowledge.item.fromInbox')}>
      <blockquote className="border-s-2 ps-3">
        <p
          dir="auto"
          className="scrollbar-slim max-h-60 overflow-y-auto whitespace-pre-wrap"
        >
          {capture.text.trim()}
        </p>
        <ShortDate
          value={capture.createdAt}
          className="mt-1 block text-xs text-muted-foreground"
        />
      </blockquote>
    </Detail>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 text-xs font-medium text-muted-foreground">
        {label}
      </h3>
      <div className="text-sm wrap-break-word ">{children}</div>
    </section>
  )
}
