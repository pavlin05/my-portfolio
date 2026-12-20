import { useEffect, useSyncExternalStore } from 'react'

// 'system' follows the operating system setting (nothing saved);
// 'light' and 'dark' are saved in localStorage. index.html applies the
// same rule before React loads, so the page never flashes the wrong theme.
export type ThemePreference = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'theme'
const order: ThemePreference[] = ['system', 'light', 'dark']

// The saved choice as an external store, shared by every toggle on the
// page and by other tabs (the storage event).
const listeners = new Set<() => void>()

const subscribe = (onChange: () => void) => {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

const readSaved = (): ThemePreference => {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

// null while React reuses the prerendered HTML (scripts/prerender.ts),
// which cannot know the saved choice; React reads it right after.
const readOnServer = () => null

export function useTheme() {
  const stored = useSyncExternalStore(subscribe, readSaved, readOnServer)
  const preference = stored ?? 'system'

  useEffect(() => {
    // Until the choice is known, the class set by index.html stays.
    if (stored === null) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = stored === 'dark' || (stored === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    if (stored !== 'system') return
    // Follow the system while it changes (for example at sunset).
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [stored])

  // system -> light -> dark -> system
  const cycleTheme = () => {
    const next = order[(order.indexOf(preference) + 1) % order.length]
    if (next === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
    listeners.forEach((notify) => notify())
  }

  return { preference, cycleTheme }
}
