import { useEffect, useRef, useState } from 'react'
import { getMarkRange, posToDOMRect, type Editor } from '@tiptap/react'
import { BookOpen, SpellCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent } from '@/components/ui/popover'
import { useTopics } from '@/features/grammar/hooks/use-grammar'
import { ItemSheet } from '@/features/knowledge/components/ItemSheet'
import {
  useKnowledge,
  useKnowledgeActions,
} from '@/features/knowledge/hooks/use-knowledge'
import { useIsMobile } from '@/hooks/use-mobile'

// The pointer passes over many words: only one it stays on opens the card
const openDelay = 350
// Time to move from the words into the card
const closeDelay = 200

// The two kinds of linked words, and the mark of each
const kinds = {
  item: { mark: 'knowledgeLink', attribute: 'itemId' },
  topic: { mark: 'grammarLink', attribute: 'topicId' },
} as const
type Kind = keyof typeof kinds

type Peek = {
  kind: Kind
  id: string
  /** Where the words are on the screen */
  getRect: () => DOMRect
}

/**
 * The card of linked words in a note. An item shows its meaning and first
 * example, a grammar topic its summary and structure, both with Open. Desktop: the pointer stays on the words. Phones: the
 * cursor goes into them with a tap.
 */
export function KnowledgePeek({ editor }: { editor: Editor }) {
  const isMobile = useIsMobile()
  const [peek, setPeek] = useState<Peek | null>(null)
  const [sheetItemId, setSheetItemId] = useState<string | null>(null)
  const timer = useRef<number>(undefined)

  function later(action: () => void, delay: number) {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(action, delay)
  }

  // Desktop: the pointer over the words
  useEffect(() => {
    if (isMobile) return
    const dom = editor.view.dom
    const wordsAt = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest<HTMLElement>('[data-item-id], [data-topic-id]')
        : null

    function onOver(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      const words = wordsAt(event.target)
      if (!words) return
      const { itemId, topicId } = words.dataset
      const found: Pick<Peek, 'kind' | 'id'> | null = itemId
        ? { kind: 'item', id: itemId }
        : topicId
          ? { kind: 'topic', id: topicId }
          : null
      if (!found) return
      later(
        () =>
          setPeek({ ...found, getRect: () => words.getBoundingClientRect() }),
        openDelay,
      )
    }
    function onOut(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      const words = wordsAt(event.target)
      const to = event.relatedTarget
      // Still inside the same words, or straight into the card. React handles
      // entering the card before this, so the card cannot stop it itself
      if (
        !words ||
        (to instanceof Node && words.contains(to)) ||
        (to instanceof Element && to.closest('[data-slot="popover-content"]'))
      ) {
        return
      }
      later(() => setPeek(null), closeDelay)
    }

    dom.addEventListener('pointerover', onOver)
    dom.addEventListener('pointerout', onOut)
    return () => {
      dom.removeEventListener('pointerover', onOver)
      dom.removeEventListener('pointerout', onOut)
      window.clearTimeout(timer.current)
    }
  }, [editor, isMobile])

  // Phones: the cursor inside the words. Typing closes the card
  useEffect(() => {
    if (!isMobile) return
    function find(kind: Kind): Peek | null {
      const { selection, doc } = editor.state
      const { mark, attribute } = kinds[kind]
      const id = editor.getAttributes(mark)[attribute] as string | undefined
      const range =
        selection.empty && id
          ? getMarkRange(doc.resolve(selection.from), editor.schema.marks[mark])
          : undefined
      if (!range || !id) return null
      return {
        kind,
        id,
        getRect: () => posToDOMRect(editor.view, range.from, range.to),
      }
    }
    const onSelection = () => setPeek(find('item') ?? find('topic'))
    const close = () => setPeek(null)

    editor.on('selectionUpdate', onSelection)
    editor.on('update', close)
    return () => {
      editor.off('selectionUpdate', onSelection)
      editor.off('update', close)
    }
  }, [editor, isMobile])

  return (
    <>
      <PeekCard
        peek={peek}
        // Desktop: open while the pointer is on the card. Not on phones, where
        // a finger leaves after every tap
        onPointerEnter={
          isMobile ? undefined : () => window.clearTimeout(timer.current)
        }
        onPointerLeave={
          isMobile ? undefined : () => later(() => setPeek(null), closeDelay)
        }
        onClose={() => setPeek(null)}
        onOpenItem={(itemId) => {
          setPeek(null)
          setSheetItemId(itemId)
        }}
      />
      <PeekSheet itemId={sheetItemId} onClose={() => setSheetItemId(null)} />
    </>
  )
}

const openClass = '-ms-2 self-start text-xs text-accent-foreground max-md:h-6'

function PeekCard({
  peek,
  onPointerEnter,
  onPointerLeave,
  onClose,
  onOpenItem,
}: {
  peek: Peek | null
  onPointerEnter?: () => void
  onPointerLeave?: () => void
  onClose: () => void
  onOpenItem: (itemId: string) => void
}) {
  const { t } = useTranslation()
  const { items = [] } = useKnowledge()
  const { data: topics = [] } = useTopics()
  // Deleted, or the list is not loaded yet: no card
  const item =
    peek?.kind === 'item' ? items.find(({ id }) => id === peek.id) : undefined
  const topic =
    peek?.kind === 'topic' ? topics.find(({ id }) => id === peek.id) : undefined
  const [example] = item?.examples ?? []
  const [pattern] = topic?.patterns ?? []

  return (
    <Popover
      open={Boolean(item ?? topic)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      {peek && (item ?? topic) && (
        <PopoverContent
          anchor={{ getBoundingClientRect: peek.getRect }}
          side="bottom"
          align="start"
          sideOffset={6}
          collisionPadding={{ top: 64, bottom: 64, left: 12, right: 12 }}
          // The cursor and, on phones, the keyboard stay in the note
          initialFocus={false}
          finalFocus={false}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          aria-label={t(item ? 'notes.peek.label' : 'notes.peek.topicLabel')}
          className="w-[min(18rem,calc(100vw-1.5rem))] gap-1.5 rounded-2xl p-3"
        >
          <p
            lang="en"
            dir="auto"
            className="font-heading text-section font-bold wrap-break-word"
          >
            {item?.term ?? topic?.title}
          </p>
          {item?.meaning && (
            <p lang="en" dir="auto">
              {item.meaning}
            </p>
          )}
          {item?.translation && <p dir="auto">{item.translation}</p>}
          {topic?.summary && <p dir="auto">{topic.summary}</p>}
          {(example ?? pattern) && (
            <p
              lang="en"
              dir="auto"
              className="border-t pt-1.5 text-muted-foreground italic"
            >
              {example?.text ?? pattern?.pattern}
            </p>
          )}
          {item ? (
            <Button
              variant="ghost"
              size="xs"
              className={openClass}
              onClick={() => onOpenItem(item.id)}
            >
              <BookOpen aria-hidden="true" className="size-3" />
              {t('notes.peek.open')}
            </Button>
          ) : (
            // Its own page, as the topic links above the text
            <Button
              variant="ghost"
              size="xs"
              className={openClass}
              render={<Link to={`/grammar/${topic?.id}`} />}
            >
              <SpellCheck aria-hidden="true" className="size-3" />
              {t('notes.peek.open')}
            </Button>
          )}
        </PopoverContent>
      )}
    </Popover>
  )
}

/** The whole item, in the same side panel as in My Knowledge */
function PeekSheet({
  itemId,
  onClose,
}: {
  itemId: string | null
  onClose: () => void
}) {
  const { items = [], categories = [] } = useKnowledge()
  const actions = useKnowledgeActions()
  const item = itemId && items.find(({ id }) => id === itemId)
  if (!item) return null

  return (
    <ItemSheet
      // Each item starts with its reading view
      key={item.id}
      item={item}
      categories={categories}
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      onUpdate={(values) => actions.updateItem(item.id, values)}
      onDelete={async () => {
        await actions.deleteItem(item.id)
        onClose()
      }}
    />
  )
}
