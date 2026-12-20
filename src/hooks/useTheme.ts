import { useEffect, useState } from 'react'

// 'system' follows the operating system setting (nothing saved);
// 'light' and 'dark' are saved in localStorage. index.html applies the
// same rule before React loads, so the page never flashes the wrong theme.
export type ThemePreference = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'theme'
const order: ThemePreference[] = ['system', 'light', 'dark']

const getInitialPreference = (): ThemePreference => {
  // At build time (prerender) there is no browser.
  if (typeof window === 'undefined') return 'system'
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

export function useTheme() {
  const [preference, setPreference] =
    useState<ThemePreference>(getInitialPreference)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark =
        preference === 'dark' || (preference === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    if (preference !== 'system') return
    // Follow the system while it changes (for example at sunset).
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [preference])

  // system -> light -> dark -> system
  const cycleTheme = () => {
    const next = order[(order.indexOf(preference) + 1) % order.length]
    if (next === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
    setPreference(next)
  }

  return { preference, cycleTheme }
}
