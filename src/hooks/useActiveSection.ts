import { useEffect, useState } from 'react'

const HEADER_HEIGHT = 80 // px, the sticky navbar (h-20)

// Returns the id of the section the user is reading, so the menu can
// highlight it: the last section whose top has passed a line a bit below
// the navbar. At the bottom of the page the last section wins, because a
// short final section (Contact) never reaches the top.
const useActiveSection = (ids: readonly string[]) => {
  const [active, setActive] = useState<string>(ids[0] ?? '')
  const key = ids.join(',')

  useEffect(() => {
    const sectionIds = key.split(',')
    let frame = 0

    const update = () => {
      frame = 0
      const line = HEADER_HEIGHT + window.innerHeight * 0.25
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2

      let current = sectionIds[0]
      if (atBottom) current = sectionIds[sectionIds.length - 1]
      else {
        for (const id of sectionIds) {
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= line) current = id
        }
      }
      setActive(current)
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [key])

  return active
}

export default useActiveSection
