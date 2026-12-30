import { useImperativeHandle, type Ref } from 'react'
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Underline,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { RichTextNode } from '../lib/rich-text'

// Only the main tools. The API refuses everything else, see
// api/src/modules/knowledge/rich-text.schema.ts
const extensions = [
  StarterKit.configure({
    blockquote: false,
    code: false,
    codeBlock: false,
    heading: false,
    horizontalRule: false,
    link: false,
    strike: false,
    trailingNode: false,
    // The number or dot goes to the side where the text of the item starts
    listItem: { HTMLAttributes: { dir: 'auto' } },
  }),
]

type EditorProps = {
  /** Lets the form move to the editor when it has an error */
  ref: Ref<{ focus: () => void }>
  id: string
  label: string
  /** Read once, when the editor opens */
  defaultValue: RichTextNode | null
  /** null when there is no text */
  onChange: (value: RichTextNode | null) => void
  onBlur: () => void
  'aria-invalid'?: true
  'aria-describedby'?: string
}

/** A small text editor that looks like a Textarea, with a row of tools */
export function RichTextEditor({
  ref,
  id,
  label,
  defaultValue,
  onChange,
  onBlur,
  'aria-invalid': invalid,
  'aria-describedby': describedBy,
}: EditorProps) {
  const editor = useEditor({
    extensions,
    content: defaultValue,
    editorProps: {
      attributes: {
        id,
        'aria-label': label,
        'aria-multiline': 'true',
        ...(invalid && { 'aria-invalid': 'true' }),
        ...(describedBy && { 'aria-describedby': describedBy }),
        class:
          'rich-text scrollbar-slim max-h-72 min-h-16 overflow-y-auto px-3.5 py-2 text-sm outline-none md:px-4',
      },
    },
    onUpdate: ({ editor }) =>
      onChange(editor.getText().trim() ? editor.getJSON() : null),
    onBlur,
  })
  useImperativeHandle(ref, () => ({ focus: () => editor.view.dom.focus() }))

  return (
    <div className="rounded-2xl border border-input transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:bg-input/30">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )
}

type Tool = {
  name: 'bold' | 'italic' | 'underline' | 'bulletList' | 'orderedList'
  icon: LucideIcon
  toggle: (editor: Editor) => void
}

const tools: Tool[] = [
  {
    name: 'bold',
    icon: Bold,
    toggle: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    name: 'italic',
    icon: Italic,
    toggle: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    name: 'underline',
    icon: Underline,
    toggle: (editor) => editor.chain().focus().toggleUnderline().run(),
  },
  {
    name: 'bulletList',
    icon: List,
    toggle: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    name: 'orderedList',
    icon: ListOrdered,
    toggle: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
]

function Toolbar({ editor }: { editor: Editor }) {
  const { t } = useTranslation()
  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      tools.filter(({ name }) => editor.isActive(name)).map(({ name }) => name),
  })

  return (
    <div
      role="group"
      aria-label={t('knowledge.editor.tools')}
      className="flex gap-0.5 border-b px-2 py-1 md:px-2.5"
    >
      {tools.map(({ name, icon: Icon, toggle }) => (
        <Button
          key={name}
          variant="ghost"
          size="icon-sm"
          title={t(`knowledge.editor.${name}`)}
          aria-label={t(`knowledge.editor.${name}`)}
          aria-pressed={active.includes(name)}
          className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground max-md:size-9"
          // Keeps the selected text and, on phones, the keyboard
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => toggle(editor)}
        >
          <Icon aria-hidden="true" />
        </Button>
      ))}
    </div>
  )
}

/** Shows saved rich text. It never goes through innerHTML. */
export function RichTextView({ value }: { value: RichTextNode }) {
  const editor = useEditor(
    {
      extensions,
      content: value,
      editable: false,
      editorProps: { attributes: { role: 'group', class: 'rich-text' } },
    },
    [value],
  )
  return <EditorContent editor={editor} />
}
