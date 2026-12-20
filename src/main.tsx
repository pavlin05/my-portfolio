import React, { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './i18n'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import './index.css'

const container = document.getElementById('root') as HTMLElement
const root = createRoot(container)

root.render(
  <React.StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
  </React.StrictMode>,
)
