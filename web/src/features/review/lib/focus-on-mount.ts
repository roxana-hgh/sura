// A ref for text that replaces a button that was just pressed. Moving the focus
// there keeps the place of keyboard users, and screen readers read the text. It
// needs tabIndex={-1}.
export function focusOnMount(element: HTMLElement | null) {
  element?.focus()
}
