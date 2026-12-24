import React, { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { FiChevronDown } from 'react-icons/fi'
import { homePath, langFromPath } from '../../lib/lang'
import { Button } from '../shadcn/button'
import { languages } from './languages'

const loadMenu = () => import('./LanguageMenu')
const LanguageMenu = lazy(loadMenu)

// Language dropdown, used in the navbar and in SimpleLayout (Animio pages).
// Until the first click only the button exists; the click loads the menu,
// which starts open. Hover and focus load it early, so there is no wait.
const LanguageSwitcher: React.FC = () => {
  const [used, setUsed] = useState(false)
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const currentLang =
    languages.find((l) => l.code === i18n.resolvedLanguage) ?? languages[0]

  // On the portfolio each language has its own URL, so switching also
  // moves to "/", "/en" or "/es". Other pages only change the language.
  const changeLanguage = async (lang: string) => {
    await i18n.changeLanguage(lang)
    if (langFromPath(location.pathname)) navigate(homePath(lang))
  }

  const button = (
    <Button
      variant="outline"
      // Starts with the visible text ("IT"), as screen-reader users hear it.
      aria-label={`${currentLang.label} – ${t('nav.language')}`}
      aria-haspopup="menu"
      className="group/language rounded-full px-3 shadow-sm"
    >
      <span aria-hidden>{currentLang.flag}</span>
      {currentLang.label}
      <FiChevronDown
        className="transition-transform duration-300 group-data-popup-open/language:rotate-180"
        aria-hidden
      />
    </Button>
  )

  if (!used)
    return React.cloneElement(button, {
      'aria-expanded': false,
      onPointerEnter: loadMenu,
      onFocus: loadMenu,
      onClick: () => setUsed(true),
    })

  return (
    <Suspense fallback={button}>
      <LanguageMenu current={currentLang} onChange={changeLanguage}>
        {button}
      </LanguageMenu>
    </Suspense>
  )
}

export default LanguageSwitcher
