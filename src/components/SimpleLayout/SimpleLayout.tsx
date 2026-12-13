import React, { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router-dom'
import { FaArrowLeft, FaMagento } from 'react-icons/fa'
import Footer from '../Footer'

// Layout for standalone pages (Animio legal pages, 404): a small header
// with a way back to the portfolio, the page, and the footer.
const SimpleLayout: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-gray-200 dark:bg-gray-800 transition-colors duration-300">
        <div className="max-w-3xl mx-auto flex items-center justify-between px-6 h-16">
          <Link to="/" className="flex items-center gap-2">
            <FaMagento size={20} className="text-blue-600" aria-hidden />
            <span className="text-xl font-bold text-gray-800 dark:text-gray-200">
              Pablo
            </span>
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            <FaArrowLeft className="w-3 h-3" aria-hidden />
            {t('common.backToSite')}
          </Link>
        </div>
      </header>

      <div className="flex-1">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </div>

      <Footer />
    </div>
  )
}

export default SimpleLayout
