/** Turns on public/sw.js, only in the build: Vite does not need it while developing */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      // Sura works the same without it
      console.warn('The service worker could not start', error)
    })
  })
}
