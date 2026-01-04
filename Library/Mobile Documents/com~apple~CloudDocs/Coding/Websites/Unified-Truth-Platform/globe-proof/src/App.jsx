import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Hub from './pages/Hub'
import EarthDebunk from './pages/EarthDebunk'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/earth" element={<EarthDebunk />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
