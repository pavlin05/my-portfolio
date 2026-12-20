// Writes static HTML for the pages below into dist/, after `vite build`
// (client) and `vite build --ssr src/entry-server.tsx` (server). Search
// engines and link previews then see the content without running JS.
// The browser still renders the page with createRoot (src/main.tsx).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const routes = ['/', '/animio/privacy', '/animio/delete-account']

const dist = join(import.meta.dir, '..', 'dist')
const serverDir = join(import.meta.dir, '..', 'dist-server')
const { render } = (await import(join(serverDir, 'entry-server.mjs'))) as {
  render: (url: string) => Promise<string>
}
const template = readFileSync(join(dist, 'index.html'), 'utf8')

const titleRe = /<title>[\s\S]*?<\/title>/
const siteUrl = 'https://www.pablo-munoz.com'

for (const route of routes) {
  let body = await render(route)

  // A page's own <title> (React 19 renders it in place) goes to <head>.
  let html = template
  const title = body.match(titleRe)?.[0]
  if (title) {
    body = body.replace(titleRe, '')
    html = html.replace(titleRe, title)
  }

  // dist/index.html is also what the host serves for every other path
  // (the SPA fallback, for example /animio/reset-password). There the
  // prerendered page is hidden before paint, so no other page flashes
  // before the right one renders.
  const guard =
    `<script>if((location.pathname.replace(/\\/+$/,'')||'/')!==${JSON.stringify(route)})` +
    `document.documentElement.classList.add('prerender-other')</script>` +
    `<style>.prerender-other [data-prerender]{display:none}</style>`
  // Each page is its own canonical URL (index.html points to the home).
  if (route !== '/') {
    const url = `${siteUrl}${route}`
    html = html
      .replace(
        /(<link rel="canonical" href=")[^"]*"/,
        `$1${url}"`,
      )
      .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
  }

  html = html
    .replace('</head>', `${guard}</head>`)
    .replace(
      '<div id="root"></div>',
      `<div id="root"><div data-prerender>${body}</div></div>`,
    )

  const file =
    route === '/' ? join(dist, 'index.html') : join(dist, route, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  console.log(`prerendered ${route} -> ${file.slice(dist.length + 1)}`)
}

rmSync(serverDir, { recursive: true, force: true })
