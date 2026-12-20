import React from 'react'
import { useTranslation } from 'react-i18next'
import Typography from '../../components/Ui/Typography'
import { Section, SectionSeparator } from '../../components/Section/Section.tsx'
import { site } from '../../config/site'

const AboutMe: React.FC = () => {
  const { t } = useTranslation()

  const information = [
    { label: t('aboutMe.name'), text: site.name },
    { label: t('aboutMe.residence'), text: t('aboutMe.italy') },
    {
      label: t('aboutMe.email'),
      text: site.email,
      href: `mailto:${site.email}`,
    },
  ]

  return (
    <Section id="aboutMe" className="gap-12 justify-center">
      <div className="text-center">
        <Typography variant="h2" bold>
          {t('aboutMe.title')}
        </Typography>
        <SectionSeparator />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 place-items-start">
        <dl className="flex flex-col gap-4 w-full">
          {information.map((info) => (
            <div
              key={info.label}
              className="flex flex-col sm:flex-row sm:gap-x-4"
            >
              <dt className="shrink-0 sm:w-36 font-bold text-gray-800 dark:text-gray-200">
                {info.label}
              </dt>
              <dd className="text-gray-800 dark:text-gray-300 break-all">
                {info.href ? (
                  <a
                    href={info.href}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {info.text}
                  </a>
                ) : (
                  info.text
                )}
              </dd>
            </div>
          ))}
        </dl>

        <Typography className="leading-relaxed">
          {t('aboutMe.description')}
        </Typography>
      </div>
    </Section>
  )
}

export default AboutMe
