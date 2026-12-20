import React from 'react'
import { useTranslation } from 'react-i18next'
import { FiMonitor, FiMoon, FiSun } from 'react-icons/fi'
import { ThemePreference, useTheme } from '../../hooks/useTheme.ts'

const icons: Record<ThemePreference, React.ReactNode> = {
  system: <FiMonitor size={22} />,
  light: <FiSun size={22} />,
  dark: <FiMoon size={22} />,
}

const labelKeys: Record<ThemePreference, string> = {
  system: 'nav.themeSystem',
  light: 'nav.themeLight',
  dark: 'nav.themeDark',
}

// Theme switch with three states (system, light, dark): the icon shows the
// current one, a click moves to the next. Used in the navbar and in
// SimpleLayout (Animio pages).
const ThemeToggle: React.FC = () => {
  const { preference, cycleTheme } = useTheme()
  const { t } = useTranslation()
  const label = t(labelKeys[preference])

  return (
    <button
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className="grid place-items-center w-9 h-9 rounded-full text-gray-800 dark:text-gray-200
                 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-300"
    >
      {icons[preference]}
    </button>
  )
}

export default ThemeToggle
