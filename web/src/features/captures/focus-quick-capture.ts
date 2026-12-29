export const quickCaptureId = 'quick-capture'

// Any "Quick capture" button moves the cursor to the floating bar
export function focusQuickCapture() {
  document.getElementById(quickCaptureId)?.focus()
}
