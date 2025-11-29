import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import LearnTadasana from './pages/LearnTadasana'
import LiveCamera from './pages/LiveCamera'
import UploadAnalyze from './pages/UploadAnalyze'

function App() {
  return (
    <div className="mobile-container">
      <Layout>
        <Routes>
          <Route path="/" element={<LearnTadasana />} />
          <Route path="/camera" element={<LiveCamera />} />
          <Route path="/upload" element={<UploadAnalyze />} />
        </Routes>
      </Layout>
    </div>
  )
}

export default App