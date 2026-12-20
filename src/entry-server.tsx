// Build-time render of one route to HTML, used by scripts/prerender.ts.
// The browser still starts with createRoot (src/main.tsx), which replaces
// this HTML: language and theme are picked on the client, so there is
// nothing to hydrate.
import React, { Suspense } from 'react'
import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import i18n from './i18n'
import { AppRoutes } from './App'
import { langFromPath } from './lib/lang'

export async function render(url: string): Promise<string> {
  // The portfolio in its URL's language; the Animio pages in Italian.
  await i18n.changeLanguage(langFromPath(url) ?? 'it')
  const tree = (
    <React.StrictMode>
      <Suspense fallback={null}>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </Suspense>
    </React.StrictMode>
  )
  // React writes a Suspense boundary bigger than progressiveChunkSize
  // (12.8 kB by default; the privacy policy is bigger) after a placeholder,
  // with inline scripts that swap it in. The Content-Security-Policy
  // blocks those scripts, so every page must come out as plain HTML.
  const { prelude } = await prerender(tree, {
    progressiveChunkSize: Number.MAX_SAFE_INTEGER,
  })
  return new Response(prelude).text()
}
