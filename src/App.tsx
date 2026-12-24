import React, { lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Portfolio from './views/Portfolio/Portfolio'
import SimpleLayout from './components/SimpleLayout/SimpleLayout'
import NotFound from './views/NotFound/NotFound'

// The Animio pages (and Supabase, used by ResetPassword) are loaded only
// when one of them is opened, so portfolio visitors never download them.
const PrivacyPolicy = lazy(() => import('./views/Animio/PrivacyPolicy'))
const DeleteAccount = lazy(() => import('./views/Animio/DeleteAccount'))
const ResetPassword = lazy(() => import('./views/Animio/ResetPassword'))
// Private dashboard, not linked from anywhere on the site.
const Admin = lazy(() => import('./views/Admin/Admin'))

// The routes without a router, so the build-time prerender
// (src/entry-server.tsx) can render them inside a StaticRouter.
export const AppRoutes: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-900 transition-colors duration-300 min-h-screen">
      <Routes>
        {/* One URL per language (see src/lib/lang.ts). */}
        <Route path="/" element={<Portfolio lang="it" />} />
        <Route path="/en" element={<Portfolio lang="en" />} />
        <Route path="/es" element={<Portfolio lang="es" />} />
        <Route path="/animio/admin/*" element={<Admin />} />
        <Route element={<SimpleLayout />}>
          <Route path="/animio">
            <Route path="privacy" element={<PrivacyPolicy />} />
            <Route path="delete-account" element={<DeleteAccount />} />
            <Route path="reset-password" element={<ResetPassword />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </div>
  )
}

const App: React.FC = () => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
)

export default App
