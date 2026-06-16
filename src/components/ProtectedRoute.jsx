import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

export default function ProtectedRoute({ children, requiredRole }) {
  const { currentUser, userRole, loading } = useAuth()

  if (loading) return <Spinner label="Checking your session…" />

  if (!currentUser) {
    return <Navigate to={requiredRole === 'admin' ? '/admin-login' : '/login'} replace />
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return children
}
