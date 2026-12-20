// Writes static HTML for the pages below into dist/, after `vite build`
// (client) and `vite build --ssr src/entry-server.tsx` (server). Search
// engines and link previews then see the content without running JS.
// The browser still renders the page with createRoot (src/main.tsx).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import it from '../src/locales/it.json'
import en from '../src/locales/en.json'
import es from '../src/locales/es.json'

const siteUrl = 'https://www.pablo-munoz.com'
const texts = { it, en, es }
type Lang = keyof typeof texts

type Page = {
  route: string
  lang: Lang
  description: (t: typeof it) => string
  // Portfolio pages link their language versions with hreflang.
  alternates?: boolean
}

const pages: Page[] = [
  { route: '/', lang: 'it', description: (t) => t.meta.home.description, alternates: true },
  { route: '/en', lang: 'en', description: (t) => t.meta.home.description, alternates: true },
  { route: '/es', lang: 'es', description: (t) => t.meta.home.description, alternates: true },
  { route: '/animio/privacy', lang: 'it', description: (t) => t.meta.privacy.description },
  { route: '/animio/delete-account', lang: 'it', description: (t) => t.meta.deleteAccount.description },
]

const ogLocale: Record<Lang, string> = { it: 'it_IT', en: 'en_US', es: 'es_ES' }

const dist = join(import.meta.dir, '..', 'dist')
const serverDir = join(import.meta.dir, '..', 'dist-server')
const { render } = (await import(join(serverDir, 'entry-server.mjs'))) as {
  render: (url: string) => Promise<string>
}
const template = readFileSync(join(dist, 'index.html'), 'utf8')

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Replaces the content="..." of a <meta> found by its name or property.
const setMeta = (html: string, key: string, value: string) => {
  const re = new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`index.html has no <meta> for ${key}`)
  return html.replace(re, `$1${escapeAttr(value)}$2`)
}

const titleRe = /<title>([\s\S]*?)<\/title>/
const hreflangLinks = [
  ...pages
    .filter((page) => page.alternates)
    .map((page) => `<link rel="alternate" hreflang="${page.lang}" href="${siteUrl}${page.route}"/>`),
  `<link rel="alternate" hreflang="x-default" href="${siteUrl}/"/>`,
].join('')

for (const page of pages) {
  const { route, lang } = page
  let body = await render(route)
  // Plain HTML only: React's inline scripts would be blocked by the
  // Content-Security-Policy (customHttp.yml). See src/entry-server.tsx.
  if (/<script|<template|<!--\$\?-->/.test(body)) {
    throw new Error(`${route}: the prerendered HTML has React scripts or placeholders`)
  }
  let html = template
  const url = route === '/' ? `${siteUrl}/` : `${siteUrl}${route}`

  // The page's own <title> (React 19 renders it in place) goes to <head>.
  const title = body.match(titleRe)
  if (title) {
    body = body.replace(titleRe, '')
    html = html.replace(titleRe, title[0])
  }
  const titleText = (title?.[1] ?? html.match(titleRe)?.[1] ?? '').trim()

  const description = page.description(texts[lang])
  html = setMeta(html, 'description', description)
  html = setMeta(html, 'og:title', titleText)
  html = setMeta(html, 'og:description', description)
  html = setMeta(html, 'og:url', url)
  html = setMeta(html, 'og:locale', ogLocale[lang])
  html = html.replace(
    /(<meta property="og:locale:alternate" content="[^"]*"\/>\s*)+/,
    (Object.keys(ogLocale) as Lang[])
      .filter((other) => other !== lang)
      .map((other) => `<meta property="og:locale:alternate" content="${ogLocale[other]}"/>`)
      .join('') + '\n    ',
  )
  html = html.replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)

  // data-route: read by the script in index.html, which hides this HTML
  // when the file is served for another path (the SPA fallback).
  html = html.replace(/<html lang="[^"]*"/, `<html lang="${lang}" data-route="${route}"`)
  if (page.alternates) html = html.replace('</head>', `${hreflangLinks}</head>`)

  html = html.replace(
    '<div id="root"></div>',
    // data-lang: src/main.tsx reuses this HTML only in the same language.
    `<div id="root"><div data-prerender data-lang="${lang}">${body}</div></div>`,
  )

  const file = route === '/' ? join(dist, 'index.html') : join(dist, route, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  console.log(`prerendered ${route} (${lang}) -> ${file.slice(dist.length + 1)}`)
}

rmSync(serverDir, { recursive: true, force: true })
