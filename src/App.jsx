import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Entry from './pages/Entry'
import Home from './pages/Home'
import Analyzer from './pages/Analyzer'
import Dashboard from './pages/Dashboard'

function App() {
  const { pathname } = useLocation()
  const isEntry = pathname === '/'

  return (
    <>
      {!isEntry && <Navbar />}
      <Routes>
        <Route path="/" element={<Entry />} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/analyzer" element={<ProtectedRoute><Analyzer /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      </Routes>
      {!isEntry && <Footer />}
    </>
  )
}

export default App