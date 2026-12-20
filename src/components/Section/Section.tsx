import React, { useEffect, useRef } from 'react'
import { twMerge } from 'tailwind-variants'

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  id?: string
  children: React.ReactNode
}

// Fades a section in the first time it scrolls into view. A section that is
// already on screen is never hidden, so nothing flashes on load; the CSS in
// index.css skips the animation when the user prefers reduced motion.
const useReveal = () => {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (el.getBoundingClientRect().top < window.innerHeight) return

    el.classList.add('reveal-hidden')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.remove('reveal-hidden')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      el.classList.remove('reveal-hidden')
    }
  }, [])

  return ref
}

export const Section: React.FC<SectionProps> = ({
  id,
  children,
  className,
  ...props
}) => {
  const ref = useReveal()

  return (
    <section
      ref={ref}
      id={id}
      className={twMerge(
        'reveal flex flex-col px-4 py-12 sm:px-8 md:p-16',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  )
}

type SectionSeparatorProps = React.HTMLAttributes<HTMLSpanElement>

// Short accent bar under a section title.
export const SectionSeparator: React.FC<SectionSeparatorProps> = ({
  className,
  ...props
}) => (
  <div
    aria-hidden
    className={twMerge(
      'w-16 h-1 rounded-full bg-blue-600 dark:bg-blue-400 mx-auto mt-4',
      className,
    )}
    {...props}
  />
)
