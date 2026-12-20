import React from 'react'
import { useTranslation } from 'react-i18next'
import { FiMoon, FiSun } from 'react-icons/fi'
import { useTheme } from '../../hooks/useTheme.ts'

// Light/dark switch, used in the navbar and in SimpleLayout (Animio pages).
const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme()
  const { t } = useTranslation()

  return (
    <button
      onClick={toggleTheme}
      aria-label={t('nav.toggleTheme')}
      className="rounded-full transition-transform duration-500 transform hover:rotate-180 text-gray-800 dark:text-gray-200"
    >
      {theme === 'light' ? <FiMoon size={24} /> : <FiSun size={24} />}
    </button>
  )
}

export default ThemeToggle
