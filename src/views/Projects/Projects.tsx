import React from 'react'
import { useTranslation } from 'react-i18next'
import { IconType } from 'react-icons'
import {
  SiAppstore,
  SiExpo,
  SiGithub,
  SiGoogleplay,
  SiReact,
  SiTailwindcss,
  SiTypescript,
  SiVuedotjs,
} from 'react-icons/si'
import { FiExternalLink } from 'react-icons/fi'
import { Section, SectionSeparator } from '../../components/Section/Section.tsx'
import Typography from '../../components/Ui/Typography'
import { site } from '../../config/site'

type Technology = { label: string; icon: IconType; className: string }

type ProjectLink = {
  url: string
  labelKey: string
  icon: IconType
}

type Project = {
  id: 'animio' | 'fakestore'
  features: string[] // translation keys under projects.<id>.features
  technologies: Technology[]
  links: ProjectLink[]
  image: string
  imageFit: 'contain' | 'cover'
}

const tech = {
  reactNative: {
    label: 'React Native',
    icon: SiReact,
    className: 'text-[#61DAFB]',
  },
  expo: {
    label: 'Expo',
    icon: SiExpo,
    className: 'text-[#1B1F23] dark:text-white',
  },
  typescript: {
    label: 'TypeScript',
    icon: SiTypescript,
    className: 'text-[#3178C6]',
  },
  tailwind: {
    label: 'Tailwind CSS',
    icon: SiTailwindcss,
    className: 'text-[#06B6D4]',
  },
  vue: { label: 'Vue.js', icon: SiVuedotjs, className: 'text-[#41B883]' },
} satisfies Record<string, Technology>

const projects: Project[] = [
  {
    id: 'animio',
    features: ['profiles', 'visits', 'medicines', 'veterinarians'],
    technologies: [tech.reactNative, tech.expo, tech.typescript, tech.tailwind],
    links: [
      {
        url: site.animio.appStore,
        labelKey: 'projects.animio.appStore',
        icon: SiAppstore,
      },
      {
        url: site.animio.googlePlay,
        labelKey: 'projects.animio.googlePlay',
        icon: SiGoogleplay,
      },
    ],
    image: '/images/animio_logo.webp',
    imageFit: 'contain',
  },
  {
    id: 'fakestore',
    features: ['products', 'cart', 'responsive', 'api'],
    technologies: [tech.vue, tech.typescript, tech.tailwind],
    links: [
      {
        url: 'https://pavlin05.github.io/fakestore-vue-app/',
        labelKey: 'projects.fakestore.liveDemo',
        icon: FiExternalLink,
      },
      {
        url: `${site.social.github}/fakestore-vue-app`,
        labelKey: 'projects.fakestore.github',
        icon: SiGithub,
      },
    ],
    image: '/images/fakestore-vue.webp',
    imageFit: 'cover',
  },
]

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const { t } = useTranslation()
  const name = t(`projects.${project.id}.name`)

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-md">
      <div className="aspect-video bg-gray-100 dark:bg-gray-900">
        <img
          src={project.image}
          alt={name}
          loading="lazy"
          className={`w-full h-full ${
            project.imageFit === 'contain'
              ? 'object-contain p-6'
              : 'object-cover object-top'
          }`}
        />
      </div>

      <div className="flex flex-col gap-5 p-6 flex-1">
        <div className="flex flex-col gap-2">
          <Typography
            variant="h3"
            bold
            className="text-blue-600 dark:text-blue-400"
          >
            {name}
          </Typography>
          <Typography className="leading-relaxed">
            {t(`projects.${project.id}.description`)}
          </Typography>
        </div>

        <div className="flex flex-col gap-2">
          <Typography variant="h4" bold className="text-lg">
            {t('projects.featuresTitle')}
          </Typography>
          <ul className="list-disc list-inside flex flex-col gap-1 text-sm text-gray-800 dark:text-gray-400">
            {project.features.map((feature) => (
              <li key={feature}>
                {t(`projects.${project.id}.features.${feature}`)}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <Typography variant="h4" bold className="text-lg">
            {t('projects.technologiesTitle')}
          </Typography>
          <ul className="flex flex-wrap gap-2">
            {project.technologies.map(({ label, icon: Icon, className }) => (
              <li
                key={label}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-900 text-xs font-medium text-gray-800 dark:text-gray-200"
              >
                <Icon className={`w-4 h-4 ${className}`} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-3 mt-auto pt-2">
          {project.links.map(({ url, labelKey, icon: Icon }) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 dark:bg-blue-500 text-white text-sm font-bold hover:bg-blue-700 dark:hover:bg-blue-400 transition-colors duration-300"
            >
              <Icon className="w-4 h-4" aria-hidden />
              {t(labelKey)}
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}

const Projects: React.FC = () => {
  const { t } = useTranslation()

  return (
    <Section id="projects" className="gap-12 justify-center">
      <div className="text-center">
        <Typography variant="h2" bold>
          {t('projects.title')}
        </Typography>
        <SectionSeparator />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </Section>
  )
}

export default Projects
