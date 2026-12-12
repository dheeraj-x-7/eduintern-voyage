import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/common/page-loader'
import { useAuth } from '@/features/auth/useAuth'

interface ProtectedRouteProps {
  children: ReactNode
}

const publicRoutes = ['/login', '/register'] as const

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader label="Checking your session" />
  }

  if (!user) {
    const from = publicRoutes.includes(location.pathname as (typeof publicRoutes)[number])
      ? undefined
      : { pathname: location.pathname }
    return <Navigate to="/login" replace state={from ? { from } : undefined} />
  }

  return <>{children}</>
}
