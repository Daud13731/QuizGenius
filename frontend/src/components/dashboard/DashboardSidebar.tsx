import { useEffect, useState, type ElementType, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronLeft, ChevronRight, FileText, LogOut, Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import UserAvatar from '../UserAvatar'

export interface DashboardNavItem {
  id: string
  label: string
  icon: ElementType
  /**
   * Target route. May include a `#hash` so several items can point at
   * different sections of one page. `null` marks a destination that does not
   * exist yet - the row is rendered inert instead of linking to a blank page.
   */
  path: string | null
}

interface DashboardSidebarProps {
  items: DashboardNavItem[]
  /** Shown under the user's name, e.g. "Student" or "Teacher". */
  roleLabel: string
  fallbackName?: string
  /** Notified whenever the desktop rail collapses, so the shell can reclaim space. */
  onCollapseChange?: (collapsed: boolean) => void
}

const basePath = (target: string) => target.split('#')[0]

/** Resolve the highlighted nav item from the current URL, hash included. */
export function dashboardNavIdForPath(
  items: DashboardNavItem[],
  pathname: string,
  hash = ''
): string {
  const target = `${pathname}${hash}`
  const match = items.find((item) => {
    if (!item.path) return false
    if (item.path === target) return true
    if (hash) return false
    const base = basePath(item.path)
    return pathname === base || pathname.startsWith(`${base}/`)
  })
  return match ? match.id : ''
}

interface SidebarBodyProps {
  items: DashboardNavItem[]
  activeId: string
  collapsed: boolean
  roleLabel: string
  fallbackName: string
  onNavigate?: () => void
  onToggleCollapse?: () => void
  headerAction?: ReactNode
}

function SidebarBody({
  items,
  activeId,
  collapsed,
  roleLabel,
  fallbackName,
  onNavigate,
  onToggleCollapse,
  headerAction,
}: SidebarBodyProps) {
  const { user, logout } = useAuth()

  return (
    <>
      <div className="p-6 flex items-center justify-between gap-2">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">
              QuizGenius
            </span>
          </div>
        )}
        {headerAction ??
          (onToggleCollapse ? (
            <button
              onClick={onToggleCollapse}
              aria-label="Toggle sidebar"
              className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#64748B] hover:text-white"
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          ) : null)}
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon

          if (!item.path) {
            return (
              <span
                key={item.id}
                aria-disabled="true"
                title={`${item.label} is coming soon`}
                className="sidebar-item opacity-50 cursor-not-allowed select-none"
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && (
                  <>
                    <span className="font-medium">{item.label}</span>
                    <span className="ml-auto rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">
                      Soon
                    </span>
                  </>
                )}
              </span>
            )
          }

          return (
            <Link
              key={item.id}
              to={item.path}
              onClick={onNavigate}
              className={`sidebar-item ${activeId === item.id ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/6">
        <div className="flex items-center space-x-3 p-3 bg-[#111118] rounded-xl">
          <UserAvatar className="w-10 h-10" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user?.full_name || fallbackName}
              </p>
              <p className="text-xs text-[#64748B] truncate">{roleLabel}</p>
            </div>
          )}
          <button
            onClick={logout}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#64748B] hover:text-white"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  )
}

/**
 * Dashboard rail shared by every in-app dashboard surface.
 *
 * Desktop keeps the collapsible rail the Teacher Dashboard uses; mobile reuses
 * the exact same nav list inside a drawer behind a compact top bar, so there is
 * only ever one navigation definition per role.
 */
export default function DashboardSidebar({
  items,
  roleLabel,
  fallbackName = roleLabel,
  onCollapseChange,
}: DashboardSidebarProps) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeId = dashboardNavIdForPath(items, location.pathname, location.hash)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    onCollapseChange?.(collapsed)
  }, [collapsed, onCollapseChange])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  return (
    <>
      {/* Desktop rail */}
      <aside
        className={`${
          collapsed ? 'w-20' : 'w-60'
        } sidebar-premium transition-all duration-300 hidden md:flex flex-col relative z-10`}
      >
        <SidebarBody
          items={items}
          activeId={activeId}
          collapsed={collapsed}
          roleLabel={roleLabel}
          fallbackName={fallbackName}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />
      </aside>

      {/* Mobile bar - sits below the fixed top Navbar (DashboardShell offsets the shell by pt-20) */}
      <div className="md:hidden sticky top-20 z-30 flex items-center justify-between gap-3 px-4 py-3 bg-[#0D0D14]/95 backdrop-blur border-b border-white/6">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          className="p-2 -ml-2 rounded-lg text-[#94A3B8] hover:bg-white/5 hover:text-white transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">
            QuizGenius
          </span>
        </div>
        <UserAvatar className="w-9 h-9" textClassName="text-xs" />
      </div>

      {/* Mobile drawer - same nav list, no separate navigation system */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
              className="md:hidden fixed inset-y-0 left-0 z-50 w-60 flex flex-col bg-[#0D0D14] border-r border-white/6"
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard navigation"
            >
              <SidebarBody
                items={items}
                activeId={activeId}
                collapsed={false}
                roleLabel={roleLabel}
                fallbackName={fallbackName}
                onNavigate={() => setMobileOpen(false)}
                headerAction={
                  <button
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation"
                    className="p-2 rounded-lg text-[#64748B] hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                }
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}