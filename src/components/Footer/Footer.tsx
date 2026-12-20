import React from 'react'
import { useTranslation } from 'react-i18next'
import { SiGithub } from 'react-icons/si'
import { FaLinkedin } from 'react-icons/fa'
import { site } from '../../config/site'

const Footer: React.FC = () => {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="bg-gray-200 dark:bg-gray-800 transition-colors duration-300">
      <div className="max-w-screen-lg mx-auto flex flex-col md:flex-row items-center justify-between gap-4 p-6 text-sm text-gray-700 dark:text-gray-300">
        {/* The year can differ from the prerendered one (built last year). */}
        <p suppressHydrationWarning>
          © {year} {site.name}. {t('footer.rights')}
        </p>
        <div className="flex items-center gap-5">
          <a href="/animio/privacy" className="hover:underline">
            {t('footer.animioPrivacy')}
          </a>
          <a
            href={site.social.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="hover:text-blue-600 dark:hover:text-blue-400"
          >
            <SiGithub className="w-5 h-5" aria-hidden />
          </a>
          <a
            href={site.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="hover:text-blue-600 dark:hover:text-blue-400"
          >
            <FaLinkedin className="w-5 h-5" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
