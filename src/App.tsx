import React, { lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './views/Home/Home'
import AboutMe from './views/AboutMe'
import Skills from './views/Skills'
import Projects from './views/Projects'
import Contact from './views/Contact'
import NavBar from './components/Navbar'
import Footer from './components/Footer'
import SimpleLayout from './components/SimpleLayout/SimpleLayout'
import NotFound from './views/NotFound/NotFound'
import BackToTop from './components/BackToTop/BackToTop'
import SkipLink from './components/SkipLink/SkipLink'

// The Animio pages (and Supabase, used by ResetPassword) are loaded only
// when one of them is opened, so portfolio visitors never download them.
const PrivacyPolicy = lazy(() => import('./views/Animio/PrivacyPolicy'))
const DeleteAccount = lazy(() => import('./views/Animio/DeleteAccount'))
const ResetPassword = lazy(() => import('./views/Animio/ResetPassword'))

// The routes without a router, so the build-time prerender
// (src/entry-server.tsx) can render them inside a StaticRouter.
export const AppRoutes: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-900 transition-colors duration-300 min-h-screen">
      <Routes>
        <Route
          path="/"
          element={
            <>
              <SkipLink />
              <NavBar />
              <main
                id="main-content"
                tabIndex={-1}
                className="max-w-screen-lg mx-auto outline-none"
              >
                <Home />
                <AboutMe />
                <Skills />
                <Projects />
                {/*<Services/>*/}
                <Contact />
              </main>
              <Footer />
              <BackToTop />
            </>
          }
        />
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
