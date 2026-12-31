import { Mark, mergeAttributes } from '@tiptap/react'
import {
  Details,
  DetailsContent,
  DetailsSummary,
} from '@tiptap/extension-details'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TextAlign } from '@tiptap/extension-text-align'
import { Placeholder } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import i18n from '@/i18n'

// The full editor. The API checks for the same tools, colors and links, see
// api/src/lib/rich-text.ts

export const textColors = [
  'red',
  'orange',
  'green',
  'blue',
  'violet',
  'gray',
] as const
export const highlightColors = [
  'yellow',
  'green',
  'blue',
  'pink',
  'orange',
] as const
export const alignments = ['start', 'center', 'end'] as const

/** Only web and email addresses, never javascript: */
export function isAllowedLink(url: string | undefined) {
  return (
    url !== undefined && url.length <= 2000 && /^(https?:|mailto:)/i.test(url)
  )
}

/**
 * Saves the name of a color, not its value. So each theme has its own readable
 * color (index.css), and colors pasted from other pages stay out.
 */
function colorMark(
  name: string,
  tag: string,
  attribute: string,
  colors: readonly string[],
) {
  return Mark.create({
    name,
    addAttributes: () => ({
      color: {
        default: null,
        parseHTML: (element) => element.getAttribute(attribute),
        renderHTML: ({ color }) => ({ [attribute]: color }),
      },
    }),
    parseHTML: () => [
      {
        tag: `${tag}[${attribute}]`,
        getAttrs: (element) =>
          colors.includes(element.getAttribute(attribute) ?? '') ? null : false,
      },
    ],
    renderHTML: ({ HTMLAttributes }) => [
      tag,
      mergeAttributes(HTMLAttributes),
      0,
    ],
  })
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Words of a note linked to something the user saved. Saves only its id; the
 * note shows it from the user's own items or topics.
 */
function linkMark(name: string, idName: string, attribute: string) {
  return Mark.create({
    name,
    // Typing right after the words does not make them longer
    inclusive: false,
    addAttributes: () => ({
      [idName]: {
        default: null,
        parseHTML: (element) => element.getAttribute(attribute),
        renderHTML: (attributes) => ({ [attribute]: attributes[idName] }),
      },
    }),
    parseHTML: () => [
      {
        tag: `span[${attribute}]`,
        // A pasted one with a broken id stays plain text
        getAttrs: (element) =>
          uuid.test(element.getAttribute(attribute) ?? '') ? null : false,
      },
    ],
    renderHTML: ({ HTMLAttributes }) => [
      'span',
      mergeAttributes(HTMLAttributes),
      0,
    ],
  })
}

/** An item of My Knowledge */
const KnowledgeLink = linkMark('knowledgeLink', 'itemId', 'data-item-id')
/** A grammar topic */
const GrammarLink = linkMark('grammarLink', 'topicId', 'data-topic-id')

export const noteExtensions = [
  StarterKit.configure({
    code: false,
    codeBlock: false,
    heading: { levels: [1, 2, 3] },
    link: {
      // A click puts the cursor there. The link dialog opens the address.
      openOnClick: false,
      defaultProtocol: 'https',
      isAllowedUri: isAllowedLink,
    },
    // The number or dot goes to the side where the text of the item starts
    listItem: { HTMLAttributes: { dir: 'auto' } },
  }),
  TaskList,
  TaskItem.configure({
    nested: true,
    HTMLAttributes: { dir: 'auto' },
    a11y: {
      checkboxLabel: (node) =>
        node.firstChild?.textContent || i18n.t('editor.taskList'),
    },
  }),
  TextAlign.configure({
    types: ['heading', 'paragraph'],
    alignments: [...alignments],
  }),
  colorMark('textColor', 'span', 'data-text-color', textColors),
  colorMark('highlight', 'mark', 'data-highlight', highlightColors),
  KnowledgeLink,
  GrammarLink,
  Details.configure({
    persist: true,
    HTMLAttributes: { dir: 'auto' },
    renderToggleButton: ({ element, isOpen }) => {
      element.setAttribute('aria-label', i18n.t('editor.detailsToggle'))
      element.setAttribute('aria-expanded', String(isOpen))
    },
  }),
  DetailsSummary,
  DetailsContent,
  Placeholder.configure({
    includeChildren: true,
    showOnlyCurrent: false,
    placeholder: ({ editor, node }) => {
      if (node.type.name === 'detailsSummary') {
        return i18n.t('editor.detailsPlaceholder')
      }
      return editor.isEmpty ? i18n.t('editor.placeholder') : ''
    },
  }),
]
