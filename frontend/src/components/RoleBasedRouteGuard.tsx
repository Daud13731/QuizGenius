import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface RoleBasedRouteGuardProps {
  children: ReactNode
  allowedRoles: ('teacher' | 'student')[]
}

export default function RoleBasedRouteGuard({ children, allowedRoles }: RoleBasedRouteGuardProps) {
  const { user, token, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return null
  }

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!allowedRoles.includes(user.role)) {
    const redirectPath = user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard'
    return <Navigate to={redirectPath} replace />
  }

  return <>{children}</>
}