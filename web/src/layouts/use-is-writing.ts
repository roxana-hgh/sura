import { useLocation } from 'react-router'

// An open note, and the form of a grammar topic
const writingPages = /^\/(notes\/[^/]+|grammar\/new|grammar\/[^/]+\/edit)\/?$/

/** True on the pages that need the whole screen, without Quick Capture */
export function useIsWriting() {
  return writingPages.test(useLocation().pathname)
}

/** True while a note is open: on phones it fills the screen, without the top bar */
export function useIsNoteOpen() {
  return /^\/notes\/[^/]+\/?$/.test(useLocation().pathname)
}
