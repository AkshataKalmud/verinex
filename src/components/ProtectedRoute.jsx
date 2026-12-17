import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) return <p style={{ textAlign: 'center', padding: 80 }}>Loading...</p>
  if (!user || !user.emailVerified) return <Navigate to="/" replace />
  return children
}

export default ProtectedRoute