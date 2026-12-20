import React, { Suspense } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import i18n from './i18n'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './index.css'

const app = (
  <React.StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
  </React.StrictMode>
)

const container = document.getElementById('root') as HTMLElement

// Built pages carry prerendered HTML (scripts/prerender.ts). React reuses
// it (hydration) when it belongs to this path and is in the language the
// page starts in; otherwise, and in development, it renders from scratch.
const prerendered = container.querySelector<HTMLElement>('[data-prerender]')
const reusable =
  prerendered &&
  !document.documentElement.classList.contains('prerender-other') &&
  prerendered.dataset.lang === i18n.resolvedLanguage

if (reusable) hydrateRoot(prerendered, app)
else createRoot(container).render(app)
