import React, { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import Footer from '../Footer'
import Logo from '../Logo/Logo'
import LanguageSwitcher from '../LanguageSwitcher/LanguageSwitcher'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import SkipLink from '../SkipLink/SkipLink'
import { homePath } from '../../lib/lang'

// Layout for standalone pages (Animio legal pages, 404): a small header
// with a way back to the portfolio, the page, and the footer.
const SimpleLayout: React.FC = () => {
  const { t, i18n } = useTranslation()
  const home = homePath(i18n.resolvedLanguage)

  return (
    <div className="flex flex-col min-h-screen">
      <SkipLink />
      <header className="bg-gray-200 dark:bg-gray-800 transition-colors duration-300">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 h-16">
          <Link to={home} className="flex items-center gap-2">
            <Logo className="w-7 h-7" />
            <span className="font-display text-xl font-bold text-gray-800 dark:text-gray-200">
              Pablo
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to={home}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              <FaArrowLeft className="w-3 h-3" aria-hidden />
              {/* On small phones only the arrow shows; the text stays
                  available to screen readers. */}
              <span className="sr-only sm:not-sr-only">
                {t('common.backToSite')}
              </span>
            </Link>
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </div>

      <Footer />
    </div>
  )
}

export default SimpleLayout
