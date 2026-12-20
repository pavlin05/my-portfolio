import { describe, expect, it } from 'vitest'
import it_ from './it.json'
import en from './en.json'
import es from './es.json'

// Every key path in a translation file, e.g. "animio.privacy.content.data".
// Arrays count as one key (their items are a list of strings).
const keyPaths = (value: unknown, prefix = ''): string[] =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.entries(value).flatMap(([k, v]) =>
        keyPaths(v, prefix ? `${prefix}.${k}` : k),
      )
    : [prefix]

const valueAt = (obj: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], obj)

const languages = { it: it_, en, es }

describe('translations', () => {
  const reference = keyPaths(it_).sort()

  it.each(['en', 'es'] as const)(
    '%s has exactly the same keys as it',
    (lang) => {
      expect(keyPaths(languages[lang]).sort()).toEqual(reference)
    },
  )

  it.each(Object.keys(languages) as (keyof typeof languages)[])(
    '%s has no empty texts (except the privacy disclaimer)',
    (lang) => {
      const empty = keyPaths(languages[lang]).filter((path) => {
        const value = valueAt(languages[lang], path)
        return (
          path !== 'animio.privacy.disclaimer' &&
          (value === '' || (Array.isArray(value) && value.length === 0))
        )
      })
      expect(empty).toEqual([])
    },
  )

  it.each(['en', 'es'] as const)(
    '%s lists the same number of items as it in every list',
    (lang) => {
      for (const path of reference) {
        const base = valueAt(it_, path)
        if (Array.isArray(base)) {
          expect(valueAt(languages[lang], path), path).toHaveLength(base.length)
        }
      }
    },
  )

  it('the Animio privacy policy has the same update date in every language', () => {
    // The dates are written differently per language; check they all name
    // the same year, so one file is not left behind after an update.
    const years = Object.values(languages).map(
      (l) => l.animio.privacy.lastUpdatedDate.match(/\d{4}/)?.[0],
    )
    expect(new Set(years).size).toBe(1)
  })
})
