import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../stores/auth'

export default function RequireAuth() {
  const token = useAuth((state) => state.token)
  const location = useLocation()
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
