import React, { useEffect, useState } from 'react'
import { FaBars, FaTimes } from 'react-icons/fa'
import Typography from '../Ui/Typography'
import Logo from '../Logo/Logo'
import LanguageSwitcher from '../LanguageSwitcher/LanguageSwitcher'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import { useTranslation } from 'react-i18next'
import useActiveSection from '../../hooks/useActiveSection'
import { homePath } from '../../lib/lang'

const navItems = ['home', 'aboutMe', 'skills', 'projects', 'contact'] as const

const NavBar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const { t, i18n } = useTranslation()
  const activeSection = useActiveSection(navItems)

  // At the top of the page the bar blends into the hero; once the page
  // scrolls it gets a solid background and a soft shadow.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 h-20 z-50 backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-300 border-b ${
        scrolled || menuOpen
          ? 'bg-white/80 dark:bg-gray-900/80 border-gray-200 dark:border-gray-800 shadow-md'
          : 'bg-white/60 dark:bg-gray-900/60 border-transparent'
      }`}
    >
      <nav className="h-[inherit] max-w-screen-lg flex items-center justify-between mx-auto p-4 md:p-6">
        {/* Logo */}
        <a
          href={homePath(i18n.resolvedLanguage)}
          className="flex items-center space-x-2 rtl:space-x-reverse"
        >
          <Logo />
          <Typography variant="p" className="font-display text-2xl" bold>
            Pablo
          </Typography>
        </a>

        {/* Desktop menu */}
        <ul className="hidden lg:flex gap-6">
          {navItems.map((item) => (
            <li key={item} className="relative group">
              <a
                href={`#${item}`}
                aria-current={activeSection === item ? 'location' : undefined}
                className="relative px-2 py-2 text-gray-800 dark:text-gray-200 cursor-pointer
                           transition-colors duration-300 hover:text-blue-600 dark:hover:text-blue-400
                           aria-[current=location]:font-bold aria-[current=location]:!text-blue-600 dark:aria-[current=location]:!text-blue-400"
              >
                {t(`nav.${item}`)}
                <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-blue-600 transition-all duration-300 group-hover:w-full" />
              </a>
            </li>
          ))}
        </ul>

        {/* Right side controls */}
        <div className="flex items-center gap-4 relative">
          <LanguageSwitcher />
          <ThemeToggle />

          {/* Hamburger menu (mobile and tablet) */}
          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-full text-gray-800 dark:text-gray-200 lg:hidden"
            aria-label={t('nav.toggleMenu')}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile and tablet menu */}
      <ul
        id="mobile-menu"
        className={`fixed top-20 w-full h-[calc(100vh-80px)] bg-white dark:bg-gray-900 lg:hidden
                    transition-[transform,visibility] duration-300 overflow-hidden ${
                      menuOpen ? 'translate-x-0' : '-translate-x-full invisible'
                    }`}
      >
        {navItems.map((item) => (
          <li key={item} className="flex">
            <a
              href={`#${item}`}
              aria-current={activeSection === item ? 'location' : undefined}
              className="w-full text-gray-800 dark:text-gray-200 p-8 text-center
                         aria-[current=location]:font-bold aria-[current=location]:!text-blue-600 dark:aria-[current=location]:!text-blue-400 aria-[current=location]:underline"
              onClick={() => setMenuOpen(false)}
            >
              {t(`nav.${item}`)}
            </a>
          </li>
        ))}
      </ul>
    </header>
  )
}

export default NavBar
