import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { homePath, langFromPath } from '../../lib/lang'

const languages = [
  { code: 'it', label: 'IT', flag: '🇮🇹' },
  { code: 'en', label: 'EN', flag: '🇬🇧' },
  { code: 'es', label: 'ES', flag: '🇪🇸' },
]

// Language dropdown, used in the navbar and in SimpleLayout (Animio pages).
const LanguageSwitcher: React.FC = () => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const currentLang =
    languages.find((l) => l.code === i18n.resolvedLanguage) ?? languages[0]

  // Close the menu on a click outside it or on Escape.
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // On the portfolio each language has its own URL, so switching also
  // moves to "/", "/en" or "/es". Other pages only change the language.
  const changeLanguage = async (lang: string) => {
    await i18n.changeLanguage(lang)
    if (langFromPath(location.pathname)) navigate(homePath(lang))
    setOpen(false)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((value) => !value)}
        // Starts with the visible text ("IT"), as screen-reader users hear it.
        aria-label={`${currentLang.label} – ${t('nav.language')}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-300
                   dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200
                   shadow-sm hover:shadow-md transition-all duration-300"
      >
        <span aria-hidden>{currentLang.flag}</span>
        <span className="font-semibold">{currentLang.label}</span>
        <svg
          className={`w-4 h-4 transition-transform duration-300 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('nav.language')}
          className="absolute top-12 right-0 w-32 bg-white dark:bg-gray-700
                     rounded-xl shadow-lg overflow-hidden z-50"
        >
          {languages.map((lang) => (
            <li
              key={lang.code}
              role="option"
              aria-selected={lang.code === currentLang.code}
            >
              <button
                className="w-full cursor-pointer px-4 py-2 flex items-center gap-2 text-gray-800 dark:text-gray-200
                           hover:bg-gradient-to-r hover:from-blue-500 hover:to-blue-600
                           hover:text-white dark:hover:text-white transition-all duration-200"
                onClick={() => changeLanguage(lang.code)}
              >
                <span aria-hidden>{lang.flag}</span>
                <span className="text-sm">{lang.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default LanguageSwitcher
