import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CursorGlow } from './components/layout/CursorGlow'
import { Footer } from './components/layout/Footer'
import { Nav } from './components/layout/Nav'
import { NoiseOverlay } from './components/layout/NoiseOverlay'
import { Home } from './pages/Home'
import { Photography } from './pages/Photography'

/* Case studies pull in the Markdown renderer, so they load on demand and
   don't add weight to the home page. */
const CaseStudies = lazy(() =>
  import('./pages/CaseStudies').then((m) => ({ default: m.CaseStudies })),
)
const CaseStudy = lazy(() =>
  import('./pages/CaseStudy').then((m) => ({ default: m.CaseStudy })),
)

/** Scrolls to top on route change, or to the hash target if present. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollManager />
      <NoiseOverlay />
      <CursorGlow />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/work"
          element={
            <Suspense fallback={<main className="min-h-svh" />}>
              <CaseStudies />
            </Suspense>
          }
        />
        <Route
          path="/work/:slug"
          element={
            <Suspense fallback={<main className="min-h-svh" />}>
              <CaseStudy />
            </Suspense>
          }
        />
        <Route path="/photography" element={<Photography />} />
        {/* the page used to live at the Instagram handle; keep old links working */}
        <Route path="/fang.at.f2" element={<Navigate to="/photography" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}
