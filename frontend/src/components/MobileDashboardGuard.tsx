import type { ReactNode } from 'react'
import MobileNotice from '../pages/MobileNotice'
import { useAuth } from '../contexts/AuthContext'
import { useMobileViewport } from '../hooks/useMobileViewport'

interface MobileDashboardGuardProps {
  children: ReactNode
}

/**
 * Frontend-only mobile layer placed in front of the dashboard routes.
 *
 * - Laptop/desktop: renders `children` untouched, so the existing dashboard flow is
 *   byte-for-byte the same as before.
 * - Phone (viewport <= 768px) with a session: renders the "works best on desktop" notice
 *   in place of the dashboard, which also covers opening a dashboard URL directly.
 *
 * Nothing here logs the user out, clears the token or touches the account: the session
 * stays valid, so signing in later from a computer still lands on the correct dashboard.
 */
export default function MobileDashboardGuard({ children }: MobileDashboardGuardProps) {
  const { token } = useAuth()
  const isMobile = useMobileViewport()

  if (!isMobile) return <>{children}</>

  // `token` (not `user`) decides this: it flips as soon as the session exists, so a
  // signed-in phone user never sees dashboard content flash before /auth/me resolves.
  if (!token) return <>{children}</>

  return <MobileNotice />
}