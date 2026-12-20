import React from 'react'
import { useTranslation } from 'react-i18next'

// First thing a keyboard user reaches with Tab: jumps past the header to
// #main-content. Hidden until it gets focus.
const SkipLink: React.FC = () => {
  const { t } = useTranslation()

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]
                 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:font-bold focus:shadow-lg"
    >
      {t('common.skipToContent')}
    </a>
  )
}

export default SkipLink
