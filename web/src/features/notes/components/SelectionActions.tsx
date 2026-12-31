import { useState } from 'react'
import type { Editor } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import { BookOpen, SpellCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/use-mobile'
import { selectedText, sentenceAround } from '../lib/selection'
import { GrammarPopover } from './GrammarPopover'
import { SuraPopover, type SuraRequest } from './SuraPopover'

/**
 * A small popover next to the selected words of a note. Desktop: above them.
 * Phones: under them, because the system menu (copy, paste) is above.
 * Knowledge opens Sura's card at the same words, Grammar a list of topics.
 */
export function SelectionMenu({
  editor,
  onItemCreated,
  onTopicLinked,
}: {
  editor: Editor
  /** A new item of My Knowledge from these words, to link it to the note */
  onItemCreated: (itemId: string) => void
  /** A grammar topic for these words, to link it to the note */
  onTopicLinked: (topicId: string) => void
}) {
  const isMobile = useIsMobile()
  const [request, setRequest] = useState<
    (SuraRequest & { kind: 'knowledge' | 'grammar' }) | null
  >(null)

  /** The words get a mark, so they show the item or topic later */
  function markWords(
    mark: 'knowledgeLink' | 'grammarLink',
    attributes: Record<string, string>,
    { term, from, to }: SuraRequest,
  ) {
    const { doc } = editor.state
    // Only if the same words are still there
    const isSame =
      to <= doc.content.size && doc.textBetween(from, to, ' ').trim() === term
    if (isSame) {
      editor
        .chain()
        .setTextSelection({ from, to })
        .setMark(mark, attributes)
        .run()
    }
  }

  function open(kind: 'knowledge' | 'grammar') {
    const term = selectedText(editor)
    if (!term) return
    const { from, to } = editor.state.selection
    const context = sentenceAround(editor.state.doc, from, to)
    setRequest({ kind, term, from, to, context })
  }

  function closeCard() {
    if (!request) return
    setRequest(null)
    // Back to the text, after the words, so the menu does not open again
    editor.chain().focus().setTextSelection(request.to).run()
  }

  return (
    <>
      {/* Not at the same time as the card */}
      {!request && (
        <SelectionBar
          editor={editor}
          isMobile={isMobile}
          onKnowledge={() => open('knowledge')}
          onGrammar={() => open('grammar')}
        />
      )}
      <SuraPopover
        editor={editor}
        request={request?.kind === 'knowledge' ? request : null}
        onCreated={(itemId, words) => {
          markWords('knowledgeLink', { itemId }, words)
          onItemCreated(itemId)
        }}
        onClose={closeCard}
      />
      <GrammarPopover
        editor={editor}
        request={request?.kind === 'grammar' ? request : null}
        onLinked={(topicId, words) => {
          markWords('grammarLink', { topicId }, words)
          onTopicLinked(topicId)
          closeCard()
        }}
        onClose={closeCard}
      />
    </>
  )
}

function SelectionBar({
  editor,
  isMobile,
  onKnowledge,
  onGrammar,
}: {
  editor: Editor
  isMobile: boolean
  onKnowledge: () => void
  onGrammar: () => void
}) {
  const { t } = useTranslation()

  return (
    <BubbleMenu
      // The side is read once, so a turned screen starts a new menu
      key={isMobile ? 'phone' : 'desktop'}
      editor={editor}
      shouldShow={({ editor }) =>
        editor.isFocused && selectedText(editor) !== null
      }
      options={{
        placement: isMobile ? 'bottom' : 'top',
        offset: 6,
        flip: true,
        shift: { padding: 8 },
      }}
      role="group"
      aria-label={t('notes.selection.label')}
      className="z-40 flex items-center gap-0.5 rounded-full border bg-popover p-0.5 text-popover-foreground shadow-md"
    >
      <SelectionButton
        icon={BookOpen}
        label={t('notes.selection.knowledge')}
        short={t('notes.selection.knowledgeShort')}
        onClick={onKnowledge}
      />
      <span aria-hidden="true" className="h-4 w-px bg-border max-md:h-3" />
      <SelectionButton
        icon={SpellCheck}
        label={t('notes.selection.grammar')}
        short={t('notes.selection.grammarShort')}
        onClick={onGrammar}
      />
    </BubbleMenu>
  )
}

function SelectionButton({
  icon: Icon,
  label,
  short,
  onClick,
}: {
  icon: typeof BookOpen
  /** The whole action, for screen readers and the tooltip */
  label: string
  /** What fits in the small popover */
  short: string
  onClick?: () => void
}) {
  return (
    <Button
      variant="ghost"
      size="xs"
      title={label}
      aria-label={label}
      // Phones: smaller, so it covers less of the text (11px is below the type
      // scale on purpose)
      className="h-7 gap-1 rounded-full px-2.5 text-xs max-md:h-6 max-md:gap-0.5 max-md:px-2 max-md:text-[0.6875rem]"
      // Keeps the selected text and, on phones, the keyboard
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon
        aria-hidden="true"
        className="size-3.5 text-accent-foreground max-md:size-3"
      />
      {short}
    </Button>
  )
}
