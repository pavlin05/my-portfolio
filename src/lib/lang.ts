// The portfolio has one URL per language: "/" (Italian), "/en", "/es".
// The Animio pages keep a single URL and use ?lang= or the saved choice.

export const languages = ['it', 'en', 'es'] as const
export type Lang = (typeof languages)[number]

const prefixed: readonly string[] = ['en', 'es']

// "/", "/en", "/es/" -> the language of that portfolio page; any other
// path (Animio pages, 404) -> undefined.
export const langFromPath = (pathname: string): Lang | undefined => {
  if (pathname === '/' || pathname === '') return 'it'
  const match = pathname.match(/^\/([a-z]{2})\/?$/)
  return match && prefixed.includes(match[1]) ? (match[1] as Lang) : undefined
}

// The portfolio home in a language: "/" for Italian, "/en", "/es".
export const homePath = (lang: string | undefined): string =>
  lang && prefixed.includes(lang) ? `/${lang}` : '/'
