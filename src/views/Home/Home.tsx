import React from 'react'
import { useTranslation } from 'react-i18next'
import Typography from '../../components/Ui/Typography'
import useTypewriter from '../../hooks/useTypewriter'
import { site } from '../../config/site'
import { SiGithub } from 'react-icons/si'
import { FaEnvelope, FaLinkedin } from 'react-icons/fa'

const Home: React.FC = () => {
  const { t } = useTranslation()
  const typed = useTypewriter([t('home.frontend'), t('home.backend')])

  const socials = [
    { href: site.social.github, label: 'GitHub', icon: SiGithub },
    { href: site.social.linkedin, label: 'LinkedIn', icon: FaLinkedin },
    {
      href: `mailto:${site.email}`,
      label: t('aboutMe.email'),
      icon: FaEnvelope,
    },
  ]

  return (
    <section
      id="home"
      className="grid place-items-center gap-8 px-4 pt-10 pb-12 sm:px-8 md:min-h-[calc(100vh-80px)] md:gap-10 md:p-8 md:grid-cols-2"
    >
      <div className="flex flex-col gap-4 order-2 md:order-1">
        <Typography
          variant="h1"
          bold
          className="text-3xl sm:text-4xl md:text-5xl"
        >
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
          <a
            href="#contact"
            className="cursor-pointer px-5 py-2.5 rounded-lg bg-blue-600 dark:bg-blue-500 text-white font-bold hover:bg-blue-700 dark:hover:bg-blue-400 transition-colors duration-300"
          >
            {t('home.contactMe')}
          </a>
          <a
            href="#projects"
            className="cursor-pointer px-5 py-2.5 rounded-lg border-2 border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors duration-300"
          >
            {t('home.seeProjects')}
          </a>
        </div>

        <ul className="flex items-center gap-4 mt-1">
          {socials.map(({ href, label, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                aria-label={label}
                title={label}
                {...(href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className="grid place-items-center w-10 h-10 rounded-full text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300"
              >
                <Icon className="w-5 h-5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex justify-center order-1 md:order-2">
        <div className="w-48 h-48 sm:w-[350px] sm:h-[350px] lg:w-[400px] lg:h-[400px] rounded-full border-8 sm:border-[1rem] border-blue-600 dark:border-blue-400 overflow-hidden">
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
