import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-scroll'
import Typography from '../../components/Ui/Typography'
import useTypewriter from '../../hooks/useTypewriter'
import { site } from '../../config/site'

const Home: React.FC = () => {
  const { t } = useTranslation()
  const typed = useTypewriter([t('home.frontend'), t('home.backend')])

  return (
    <section
      id="home"
      className="min-h-[calc(100vh-80px)] grid place-items-center gap-10 p-6 md:p-8 md:grid-cols-2"
    >
      <div className="flex flex-col gap-4 order-2 md:order-1">
        <Typography variant="h1" bold className="text-4xl md:text-5xl">
          {t('home.title')}
        </Typography>
        <Typography variant="p" className="text-xl font-medium" aria-hidden>
          &#60;&nbsp;
          <span className="text-blue-600 dark:text-blue-400 font-bold">
            {typed}
          </span>
          <span className="typewriter-cursor">|</span>
          &#47;&#62;
        </Typography>
        <Typography className="leading-relaxed">
          {t('home.description')}
        </Typography>

        <div className="flex flex-wrap gap-3 mt-2">
          <Link
            to="contact"
            href="#contact"
            smooth
            duration={500}
            className="cursor-pointer px-5 py-2.5 rounded-lg bg-blue-600 dark:bg-blue-500 text-white font-bold hover:bg-blue-700 dark:hover:bg-blue-400 transition-colors duration-300"
          >
            {t('home.contactMe')}
          </Link>
          <Link
            to="projects"
            href="#projects"
            smooth
            duration={500}
            className="cursor-pointer px-5 py-2.5 rounded-lg border-2 border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors duration-300"
          >
            {t('home.seeProjects')}
          </Link>
        </div>
      </div>

      <div className="flex justify-center order-1 md:order-2">
        <div className="w-64 h-64 sm:w-[350px] sm:h-[350px] lg:w-[400px] lg:h-[400px] rounded-full border-[0.75rem] sm:border-[1rem] border-blue-600 dark:border-blue-400 overflow-hidden">
          <img
            src="/images/image01.webp"
            alt={site.name}
            width={800}
            height={1066}
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}

export default Home
