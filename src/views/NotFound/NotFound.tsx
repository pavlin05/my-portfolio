import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import Typography from '../../components/Ui/Typography'
import { homePath } from '../../lib/lang'

const NotFound: React.FC = () => {
  const { t, i18n } = useTranslation()

  return (
    <main className="max-w-3xl mx-auto px-6 py-24 flex flex-col items-center text-center gap-4">
      <title>{`${t('notFound.title')} – Pablo Munoz`}</title>
      <meta name="robots" content="noindex" />
      <p className="text-7xl font-bold text-blue-600 dark:text-blue-400">404</p>
      <Typography variant="h1" bold className="text-3xl">
        {t('notFound.title')}
      </Typography>
      <Typography>{t('notFound.description')}</Typography>
      <Link
        to={homePath(i18n.resolvedLanguage)}
        className="mt-4 px-5 py-2.5 rounded-lg bg-blue-600 dark:bg-blue-500 text-white font-bold hover:bg-blue-700 dark:hover:bg-blue-400 transition-colors duration-300"
      >
        {t('notFound.backHome')}
      </Link>
    </main>
  )
}

export default NotFound
