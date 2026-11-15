import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import Home from './pages/Home'
import SectionPage from './pages/SectionPage'
import Background3D from './components/layout/Background3D'
import { pages } from './data'
import { initAnalytics, trackPageview } from './utils/analytics'

const NotFound = lazy(() => import('./pages/NotFound'))

// The build uses relative asset paths, so the app can be served from any folder
// (e.g. https://viewus.github.io/ or https://viewus.github.io/viewus/). The bundle
// lives in "<root>/assets/", so its parent folder is the router basename.
// The dev server always serves from "/".
const BASENAME = import.meta.env.DEV ? '' : new URL('..', import.meta.url).pathname.replace(/\/$/, '')

function ScrollToTop() {
  const location = useLocation()

  useEffect(() => {
    if (!(location.state as { scrollTo?: string } | null)?.scrollTo) {
      window.scrollTo({ top: 0 })
    }
    // Intentionally keyed on pathname only — a scrollTo navigation from another
    // page must not re-run this just because location.state changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return null
}

function Analytics() {
  const location = useLocation()

  useEffect(() => {
    initAnalytics()
  }, [])

  useEffect(() => {
    trackPageview(location.pathname)
  }, [location.pathname])

  return null
}

export default function AppRouter() {
  return (
    <BrowserRouter basename={BASENAME} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <Analytics />
      <Background3D />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          {pages.map((p) => (
            <Route key={p.slug} path={`/${p.slug}`} element={<SectionPage slug={p.slug} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
