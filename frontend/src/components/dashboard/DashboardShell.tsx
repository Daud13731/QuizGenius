import { useCallback, useState, type ReactNode } from 'react'
import DashboardSidebar, { type DashboardNavItem } from './DashboardSidebar'
import Navbar from '../Navbar'

interface DashboardShellProps {
  items: DashboardNavItem[]
  roleLabel: string
  fallbackName?: string
  children: ReactNode
}

/**
 * Application chrome for logged-in dashboards: the shared QuizGenius Navbar, dark
 * QuizGenius background, the sidebar rail (desktop) / drawer (mobile) and a content
 * column that tracks the rail width so nothing is clipped when it collapses.
 *
 * The Navbar is the same component the public site and Teacher Dashboard render; the
 * Footer stays out of this shell. `pt-20` matches the public Layout offset, so content
 * clears the fixed Navbar exactly as it does on the Teacher Dashboard.
 */
export default function DashboardShell({
  items,
  roleLabel,
  fallbackName,
  children,
}: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const handleCollapse = useCallback((next: boolean) => setCollapsed(next), [])

  return (
    <>
      <Navbar />
      <div
        className="min-h-screen pt-20 flex flex-col md:flex-row"
        style={{ background: '#0A0A0F' }}
      >
        <DashboardSidebar
          items={items}
          roleLabel={roleLabel}
          fallbackName={fallbackName}
          onCollapseChange={handleCollapse}
        />

        <main
          className={`flex-1 min-w-0 transition-[margin] duration-300 ${
            collapsed ? 'md:ml-20' : 'md:ml-60'
          }`}
          style={{ background: '#0A0A0F' }}
        >
          <div className="p-4 sm:p-6 md:px-8 md:py-8">{children}</div>
        </main>
      </div>
    </>
  )
}