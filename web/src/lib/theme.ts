import { create } from 'zustand'

export type Theme = 'light' | 'dark'

// Also read by the small script in index.html, which runs before the first paint
const storageKey = 'sura-theme'

// --background of each theme, for the bar of the browser or the installed app
const barColors = { light: '#f6f6f6', dark: '#161616' }

export function showBarColor(theme: Theme = useTheme.getState().theme) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', barColors[theme])
}

type ThemeState = { theme: Theme; setTheme: (theme: Theme) => void }

export const useTheme = create<ThemeState>((set) => ({
  theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  setTheme(theme) {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    showBarColor(theme)
    try {
      localStorage.setItem(storageKey, theme)
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded
    }
    set({ theme })
  },
}))
