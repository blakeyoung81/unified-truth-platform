import React, { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Hub from './pages/Hub'

const EarthDebunk = lazy(() => import('./pages/EarthDebunk'))
const BookOfMormon = lazy(() => import('./pages/BookOfMormon'))
const FilmSources = lazy(() => import('./pages/FilmSources'))
const Evolution = lazy(() => import('./pages/Evolution'))
const MoonLanding = lazy(() => import('./pages/MoonLanding'))
const Sunscreen = lazy(() => import('./pages/Sunscreen'))
const Ivermectin = lazy(() => import('./pages/Ivermectin'))
const Vaccines = lazy(() => import('./pages/Vaccines'))
const Measles = lazy(() => import('./pages/Measles'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Loading() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em' }}>
      LOADING…
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Hub />} />
          <Route path="/earth" element={<EarthDebunk />} />
          <Route path="/book-of-mormon" element={<BookOfMormon />} />
          <Route path="/book-of-mormon/sources" element={<FilmSources />} />
          <Route path="/evolution" element={<Evolution />} />
          <Route path="/moon-landing" element={<MoonLanding />} />
          <Route path="/sunscreen" element={<Sunscreen />} />
          <Route path="/ivermectin" element={<Ivermectin />} />
          <Route path="/vaccines" element={<Vaccines />} />
          <Route path="/measles" element={<Measles />} />
          <Route path="*" element={<Hub />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
