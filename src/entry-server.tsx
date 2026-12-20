// Build-time render of one route to HTML, used by scripts/prerender.ts.
// The browser still starts with createRoot (src/main.tsx), which replaces
// this HTML: language and theme are picked on the client, so there is
// nothing to hydrate.
import React, { Suspense } from 'react'
import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import i18n from './i18n'
import { AppRoutes } from './App'

export async function render(url: string): Promise<string> {
  await i18n.changeLanguage('it')
  const { prelude } = await prerender(
    <React.StrictMode>
      <Suspense fallback={null}>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </Suspense>
    </React.StrictMode>,
  )
  return new Response(prelude).text()
}
