import React from 'react'
import {
  SiFacebook,
  SiGithub,
  SiInstagram,
  SiMinutemailer,
} from 'react-icons/si'
import { FaLinkedin } from 'react-icons/fa'
import { IconType } from 'react-icons'
import { useTranslation } from 'react-i18next'
import Typography from '../../components/Ui/Typography'
import { Section, SectionSeparator } from '../../components/Section/Section.tsx'
import { Card } from '../../components/shadcn/card'
import { site } from '../../config/site'

type ContactItem = {
  label: string
  url: string
  icon: IconType
  className: string // brand colour
}

const contacts: ContactItem[] = [
  {
    label: 'E-mail',
    url: `mailto:${site.email}`,
    icon: SiMinutemailer,
    className: 'text-[#EA4335]',
  },
  {
    label: 'LinkedIn',
    url: site.social.linkedin,
    icon: FaLinkedin,
    className: 'text-[#0A66C2]',
  },
  {
    label: 'GitHub',
    url: site.social.github,
    icon: SiGithub,
    className: 'text-[#181717] dark:text-white',
  },
  {
    label: 'Instagram',
    url: site.social.instagram,
    icon: SiInstagram,
    className: 'text-[#E1306C]',
  },
  {
    label: 'Facebook',
    url: site.social.facebook,
    icon: SiFacebook,
    className: 'text-[#1877F2]',
  },
]

const ContactCard: React.FC<{ contact: ContactItem }> = ({ contact }) => {
  const Icon = contact.icon
  const isMail = contact.url.startsWith('mailto:')
  return (
    <Card
      render={
        <a
          href={contact.url}
          {...(!isMail && { target: '_blank', rel: 'noopener noreferrer' })}
        />
      }
      className="items-center justify-center gap-2 w-full h-36 md:h-40 border-transparent bg-muted text-base text-heading transition-transform duration-300 hover:scale-105"
    >
      <Icon className={`w-12 h-12 ${contact.className}`} aria-hidden />
      <span className="font-bold">{contact.label}</span>
    </Card>
  )
}

const Contact: React.FC = () => {
  const { t } = useTranslation()

  return (
    <Section id="contact" className="gap-12 justify-center">
      <div className="text-center">
        <Typography variant="h2" bold>
          {t('contact.title')}
        </Typography>
        <SectionSeparator />
        <Typography className="mt-6">{t('contact.description')}</Typography>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {contacts.map((contact) => (
          <ContactCard key={contact.label} contact={contact} />
        ))}
      </div>
    </Section>
  )
}

export default Contact
