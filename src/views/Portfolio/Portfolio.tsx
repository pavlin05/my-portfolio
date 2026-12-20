import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Home from '../Home/Home'
import AboutMe from '../AboutMe'
import Skills from '../Skills'
import Projects from '../Projects'
import Contact from '../Contact'
import NavBar from '../../components/Navbar'
import Footer from '../../components/Footer'
import BackToTop from '../../components/BackToTop/BackToTop'
import SkipLink from '../../components/SkipLink/SkipLink'
import { Lang } from '../../lib/lang'

// The single-page portfolio. It is served at "/" (Italian), "/en" and
// "/es": the URL sets the language, so each version has its own address
// for search engines. On the first load src/i18n.ts already starts in the
// right language; this effect covers moves between them inside the app.
const Portfolio: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { t, i18n } = useTranslation()

  useEffect(() => {
    if (i18n.resolvedLanguage !== lang) void i18n.changeLanguage(lang)
  }, [lang, i18n])

  return (
    <>
      <title>{t('meta.home.title')}</title>
      <SkipLink />
      <NavBar />
      <main
        id="main-content"
        tabIndex={-1}
        className="max-w-screen-lg mx-auto outline-none"
      >
        <Home />
        <AboutMe />
        <Skills />
        <Projects />
        {/*<Services/>*/}
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}

export default Portfolio
