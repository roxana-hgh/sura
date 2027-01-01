import { create } from 'zustand'

// Not in TypeScript's DOM types: only Chrome, Edge and other Chromium browsers
// have it
type InstallPromptEvent = Event & {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** The event that opens the install window, or null while that is not possible */
export const useInstallPrompt = create<{ event: InstallPromptEvent | null }>(
  () => ({ event: null }),
)

/** Runs before React: the browser sends the event once, often before the app shows */
export function listenForInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    // Sura shows its own card instead of the banner of the browser
    event.preventDefault()
    useInstallPrompt.setState({ event: event as InstallPromptEvent })
  })
  window.addEventListener('appinstalled', () =>
    useInstallPrompt.setState({ event: null }),
  )
}

/** Opens the install window of the browser. An event works only once */
export async function openInstallWindow() {
  const { event } = useInstallPrompt.getState()
  useInstallPrompt.setState({ event: null })
  await event?.prompt()
}

/** iPhone and iPad, where only the user can install, from the Share menu */
export function needsManualInstall() {
  // An iPad says it is a Mac, but no Mac has a touch screen
  const isAppleTouch =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

  return isAppleTouch && !matchMedia('(display-mode: standalone)').matches
}

const storageKey = 'sura-install-closed-at'
const quietDays = 30

/** Closed in the last 30 days */
export function wasClosedRecently() {
  try {
    const closedAt = Number(localStorage.getItem(storageKey))
    return Date.now() - closedAt < quietDays * 24 * 60 * 60 * 1000
  } catch {
    // Storage is blocked, so closing could not be remembered: never ask
    return true
  }
}

export function rememberClosed() {
  try {
    localStorage.setItem(storageKey, String(Date.now()))
  } catch {
    // Storage is blocked: the card does not show then
  }
}
