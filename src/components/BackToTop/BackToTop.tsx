import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FaArrowUp } from 'react-icons/fa'

// Round button in the bottom-right corner, shown once the page has been
// scrolled past the first screen. Scrolling follows the CSS scroll-behavior
// (smooth, unless the user prefers reduced motion).
const BackToTop: React.FC = () => {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0 })}
      aria-label={t('common.backToTop')}
      title={t('common.backToTop')}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-6 right-6 z-40 grid place-items-center w-12 h-12 rounded-full
                  bg-primary text-primary-foreground shadow-lg
                  hover:bg-[color-mix(in_oklch,var(--primary),black_12%)] transition-all duration-300
                  ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
    >
      <FaArrowUp aria-hidden />
    </button>
  )
}

export default BackToTop
