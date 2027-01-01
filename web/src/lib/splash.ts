import { showBarColor } from './theme'

// The burgundy splash of the installed app is in index.html, so it shows before
// React. In a browser tab it is hidden
const shortestMs = 600
const fadeMs = 400

let timer: number | undefined

/** Something is still loading: the splash stays */
export function holdSplash() {
  clearTimeout(timer)
}

/** Loading is done. It waits a moment, because another part may start to load */
export function releaseSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return

  clearTimeout(timer)
  // Never only a flash, also when everything loads at once
  const wait = Math.max(100, shortestMs - performance.now())
  timer = window.setTimeout(() => {
    splash.classList.add('done')
    showBarColor()
    window.setTimeout(() => splash.remove(), fadeMs)
  }, wait)
}
