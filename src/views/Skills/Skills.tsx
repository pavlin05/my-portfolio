import React from 'react'
import { useTranslation } from 'react-i18next'
import { IconType } from 'react-icons'
import {
  SiCss,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiNodedotjs,
  SiReact,
  SiRedux,
  SiTypescript,
  SiTailwindcss,
  SiReactquery,
  SiGraphql,
  SiGithub,
  SiExpo,
  SiBun,
  SiStyledcomponents,
  SiVuedotjs,
} from 'react-icons/si'
import { Section, SectionSeparator } from '../../components/Section/Section.tsx'
import Typography from '../../components/Ui/Typography'

type Skill = {
  label: string
  icon: IconType
  className: string // brand colour
}

type SkillGroup = {
  id: 'frontend' | 'mobile' | 'backend' | 'tools'
  skills: Skill[]
}

const groups: SkillGroup[] = [
  {
    id: 'frontend',
    skills: [
      { label: 'HTML', icon: SiHtml5, className: 'text-[#E34F26]' },
      { label: 'CSS', icon: SiCss, className: 'text-[#1572B6]' },
      { label: 'JavaScript', icon: SiJavascript, className: 'text-[#F7DF1E]' },
      { label: 'TypeScript', icon: SiTypescript, className: 'text-[#3178C6]' },
      { label: 'React', icon: SiReact, className: 'text-[#61DAFB]' },
      { label: 'Vue', icon: SiVuedotjs, className: 'text-[#41B883]' },
      { label: 'Redux', icon: SiRedux, className: 'text-[#764ABC]' },
      { label: 'React Query', icon: SiReactquery, className: 'text-[#FF4154]' },
      {
        label: 'Tailwind CSS',
        icon: SiTailwindcss,
        className: 'text-[#06B6D4]',
      },
      {
        label: 'Styled Components',
        icon: SiStyledcomponents,
        className: 'text-[#DB7093]',
      },
    ],
  },
  {
    id: 'mobile',
    skills: [
      { label: 'React Native', icon: SiReact, className: 'text-[#61DAFB]' },
      {
        label: 'Expo',
        icon: SiExpo,
        className: 'text-[#1B1F23] dark:text-white',
      },
    ],
  },
  {
    id: 'backend',
    skills: [
      { label: 'Node.js', icon: SiNodedotjs, className: 'text-[#339933]' },
      {
        label: 'Bun',
        icon: SiBun,
        className: 'text-[#D3A792] dark:text-[#F9F1E1]',
      },
      { label: 'GraphQL', icon: SiGraphql, className: 'text-[#E10098]' },
    ],
  },
  {
    id: 'tools',
    skills: [
      { label: 'Git', icon: SiGit, className: 'text-[#F14E32]' },
      {
        label: 'GitHub',
        icon: SiGithub,
        className: 'text-[#181717] dark:text-white',
      },
    ],
  },
]

const Skills: React.FC = () => {
  const { t } = useTranslation()

  return (
    <Section id="skills" className="gap-12 justify-center">
      <div className="text-center">
        <Typography variant="h2" bold>
          {t('skills.title')}
        </Typography>
        <SectionSeparator />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {groups.map((group) => (
          <div
            key={group.id}
            className="flex flex-col gap-4 p-4 sm:p-6 rounded-xl bg-gray-100 dark:bg-gray-800 border border-transparent transition-colors duration-300 hover:border-blue-400 dark:hover:border-blue-500"
          >
            <Typography variant="h3" bold className="text-xl">
              {t(`skills.categories.${group.id}`)}
            </Typography>
            <ul className="flex flex-wrap gap-3">
              {group.skills.map(({ label, icon: Icon, className }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-gray-900 shadow-sm transition-[transform,box-shadow] duration-200 hover:shadow-md motion-safe:hover:-translate-y-0.5"
                >
                  <Icon className={`w-6 h-6 ${className}`} aria-hidden />
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

export default Skills
