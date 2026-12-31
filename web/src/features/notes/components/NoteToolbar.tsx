import type { CSSProperties, ReactNode } from 'react'
import { useEditorState, type Editor } from '@tiptap/react'
import {
  Baseline,
  Bold,
  ChevronDown,
  Highlighter,
  Italic,
  List,
  ListCollapse,
  ListOrdered,
  ListTodo,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
  Underline,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EditorButton } from '@/components/common/EditorButton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useKeyboardInset } from '../hooks/use-keyboard-inset'
import { alignments, highlightColors, textColors } from '../lib/note-extensions'
import { LinkDialog } from './LinkDialog'

const textStyles = ['text', 'heading1', 'heading2', 'heading3'] as const

const alignIcons = {
  start: TextAlignStart,
  center: TextAlignCenter,
  end: TextAlignEnd,
}

/** What the tools show for the place where the cursor is */
function toolState(editor: Editor) {
  const level = editor.getAttributes('heading').level as 1 | 2 | 3 | undefined
  return {
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
    style: level ? (`heading${level}` as const) : ('text' as const),
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    underline: editor.isActive('underline'),
    strike: editor.isActive('strike'),
    bulletList: editor.isActive('bulletList'),
    orderedList: editor.isActive('orderedList'),
    taskList: editor.isActive('taskList'),
    blockquote: editor.isActive('blockquote'),
    details: editor.isActive('details'),
    textColor: (editor.getAttributes('textColor').color ?? null) as
      string | null,
    highlight: (editor.getAttributes('highlight').color ?? null) as
      string | null,
    align:
      alignments.find((textAlign) => editor.isActive({ textAlign })) ?? 'start',
  }
}

/** All tools in one row. On phones it scrolls sideways. */
export function NoteToolbar({ editor }: { editor: Editor }) {
  const { t } = useTranslation()
  const keyboardInset = useKeyboardInset()
  const state = useEditorState({
    editor,
    selector: ({ editor }) => toolState(editor),
  })
  const run = () => editor.chain().focus()

  function setStyle(style: (typeof textStyles)[number]) {
    if (style === 'text') run().setParagraph().run()
    else {
      const level = Number(style.at(-1)) as 1 | 2 | 3
      run().setHeading({ level }).run()
    }
  }

  function setColor(mark: 'textColor' | 'highlight', color: string | null) {
    if (color) run().setMark(mark, { color }).run()
    else run().unsetMark(mark).run()
  }

  const toggles = (tools: [Toggle, LucideIcon, () => void][]) =>
    tools.map(([name, Icon, toggle]) => (
      <EditorButton
        key={name}
        label={t(`editor.${name}`)}
        aria-pressed={state[name]}
        onClick={toggle}
      >
        <Icon aria-hidden="true" />
      </EditorButton>
    ))

  return (
    <div
      role="group"
      aria-label={t('editor.tools')}
      // Phones: at the bottom of the screen, above the keyboard. Desktop: under
      // the top bar
      style={{ '--keyboard-inset': `${keyboardInset}px` } as CSSProperties}
      className="z-10 flex items-center gap-0.5 overflow-x-auto bg-background px-2 py-1 [scrollbar-width:none] max-md:fixed max-md:inset-x-0 max-md:bottom-(--keyboard-inset) max-md:border-t max-md:pb-[max(0.25rem,env(safe-area-inset-bottom))] md:sticky md:top-14 md:flex-wrap md:rounded-3xl md:border md:bg-card md:px-2"
    >
      <EditorButton
        label={t('editor.undo')}
        disabled={!state.canUndo}
        onClick={() => run().undo().run()}
      >
        <Undo2 aria-hidden="true" className="rtl:-scale-x-100" />
      </EditorButton>
      <EditorButton
        label={t('editor.redo')}
        disabled={!state.canRedo}
        onClick={() => run().redo().run()}
      >
        <Redo2 aria-hidden="true" className="rtl:-scale-x-100" />
      </EditorButton>
      <Divider />
      <ToolMenu
        editor={editor}
        label={t('editor.style')}
        icon={
          <span className="text-xs">{t(`editor.styles.${state.style}`)}</span>
        }
        className="w-auto px-2 max-md:w-auto"
        value={state.style}
        onChange={setStyle}
        options={textStyles.map((value) => ({
          value,
          label: t(`editor.styles.${value}`),
        }))}
      />
      <Divider />
      {toggles([
        ['bold', Bold, () => run().toggleBold().run()],
        ['italic', Italic, () => run().toggleItalic().run()],
        ['underline', Underline, () => run().toggleUnderline().run()],
        ['strike', Strikethrough, () => run().toggleStrike().run()],
      ])}
      <ToolMenu
        editor={editor}
        label={t('editor.textColor')}
        icon={
          <Baseline
            aria-hidden="true"
            data-text-color={state.textColor ?? undefined}
          />
        }
        value={state.textColor}
        onChange={(color) => setColor('textColor', color)}
        options={[
          { value: null, label: t('editor.noColor') },
          ...textColors.map((value) => ({
            value,
            label: (
              <>
                <span
                  data-text-color={value}
                  aria-hidden="true"
                  className="w-4 text-center font-bold text-(--note-color)!"
                >
                  A
                </span>
                {t(`editor.colors.${value}`)}
              </>
            ),
          })),
        ]}
      />
      <ToolMenu
        editor={editor}
        label={t('editor.highlight')}
        icon={
          <span
            data-highlight={state.highlight ?? undefined}
            className="rounded-sm p-0.5"
          >
            <Highlighter aria-hidden="true" />
          </span>
        }
        value={state.highlight}
        onChange={(color) => setColor('highlight', color)}
        options={[
          { value: null, label: t('editor.noColor') },
          ...highlightColors.map((value) => ({
            value,
            label: (
              <>
                <span
                  data-highlight={value}
                  aria-hidden="true"
                  className="size-4 rounded-sm"
                />
                {t(`editor.colors.${value}`)}
              </>
            ),
          })),
        ]}
      />
      <Divider />
      {toggles([
        ['bulletList', List, () => run().toggleBulletList().run()],
        ['orderedList', ListOrdered, () => run().toggleOrderedList().run()],
        ['taskList', ListTodo, () => run().toggleTaskList().run()],
      ])}
      <ToolMenu
        editor={editor}
        label={t('editor.align')}
        icon={<AlignIcon align={state.align} />}
        value={state.align}
        onChange={(align) =>
          align === 'start'
            ? run().unsetTextAlign().run()
            : run().setTextAlign(align).run()
        }
        options={alignments.map((value) => ({
          value,
          label: (
            <>
              <AlignIcon align={value} />
              {t(`editor.alignments.${value}`)}
            </>
          ),
        }))}
      />
      <Divider />
      <LinkDialog editor={editor} />
      {toggles([
        ['blockquote', Quote, () => run().toggleBlockquote().run()],
        [
          'details',
          ListCollapse,
          () =>
            state.details
              ? run().unsetDetails().run()
              : run()
                  .setDetails()
                  .updateAttributes('details', { open: true })
                  .run(),
        ],
      ])}
      <EditorButton
        label={t('editor.horizontalRule')}
        onClick={() => run().setHorizontalRule().run()}
      >
        <Minus aria-hidden="true" />
      </EditorButton>
    </div>
  )
}

type Toggle =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'bulletList'
  | 'orderedList'
  | 'taskList'
  | 'blockquote'
  | 'details'

function AlignIcon({ align }: { align: keyof typeof alignIcons }) {
  const Icon = alignIcons[align]
  return <Icon aria-hidden="true" className="rtl:-scale-x-100" />
}

function Divider() {
  return (
    <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-border" />
  )
}

type ToolMenuProps<Value extends string | null> = {
  editor: Editor
  label: string
  icon: ReactNode
  className?: string
  value: Value
  onChange: (value: Value) => void
  options: { value: Value; label: ReactNode }[]
}

/** A tool with a few choices, of which one is active */
function ToolMenu<Value extends string | null>({
  editor,
  label,
  icon,
  className,
  value,
  onChange,
  options,
}: ToolMenuProps<Value>) {
  return (
    // Not modal, so the page behind keeps its scrollbar and does not move
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <EditorButton
            label={label}
            className={className ?? 'w-auto gap-0.5 px-1.5 max-md:w-auto'}
            // The menu needs this event to open
            onMouseDown={undefined}
          />
        }
      >
        {icon}
        <ChevronDown aria-hidden="true" className="size-3!" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-auto min-w-36"
        // Back to the text, where the selection still is
        finalFocus={() => editor.view.dom}
      >
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value ?? 'none'}
              value={option.value}
              closeOnClick
              className="min-h-8 max-md:min-h-10"
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
