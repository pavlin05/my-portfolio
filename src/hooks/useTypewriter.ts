import { useEffect, useState } from 'react'

type TypewriterOptions = {
  typeSpeed?: number // ms per typed character
  backSpeed?: number // ms per erased character
  backDelay?: number // pause before erasing a typed string
  startDelay?: number // pause before typing each string
}

const SEPARATOR = '\u0000'

// Types each string, erases it, then moves to the next one, in a loop.
// The cleanup stops the timer, so StrictMode or new strings (for example
// after a language change) never leave a second animation running.
const useTypewriter = (
  strings: string[],
  {
    typeSpeed = 100,
    backSpeed = 70,
    backDelay = 500,
    startDelay = 1500,
  }: TypewriterOptions = {},
) => {
  const [text, setText] = useState('')

  // A string key keeps the effect from restarting when the caller passes
  // a new array with the same contents on every render.
  const key = strings.filter(Boolean).join(SEPARATOR)

  useEffect(() => {
    if (!key) return
    const list = key.split(SEPARATOR)

    let index = 0
    let length = 0
    let erasing = false
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      const current = list[index]
      length += erasing ? -1 : 1
      setText(current.slice(0, length))

      if (!erasing && length === current.length) {
        erasing = true
        timer = setTimeout(tick, backDelay)
      } else if (erasing && length === 0) {
        erasing = false
        index = (index + 1) % list.length
        timer = setTimeout(tick, startDelay)
      } else {
        timer = setTimeout(tick, erasing ? backSpeed : typeSpeed)
      }
    }

    timer = setTimeout(tick, startDelay)
    return () => {
      clearTimeout(timer)
      setText('')
    }
  }, [key, typeSpeed, backSpeed, backDelay, startDelay])

  return text
}

export default useTypewriter
