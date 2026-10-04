import { useState, type ElementType } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCircle,
  Users,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import UserAvatar from '../UserAvatar'

export interface TeacherNavItem {
  id: string
  label: string
  icon: ElementType
  path: string
}

/**
 * Single source of truth for Teacher navigation.
 * Every Teacher route renders this same list, so items can never disappear
 * from one page and reappear on another. Only the active highlight changes.
 */
export const teacherNavItems: TeacherNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/teacher/dashboard' },
  { id: 'courses', label: 'My Courses', icon: BookOpen, path: '/teacher/courses' },
  { id: 'quizzes', label: 'My Quizzes', icon: FileText, path: '/teacher/quizzes' },
  { id: 'students', label: 'All Students', icon: Users, path: '/teacher/students' },
  { id: 'results', label: 'Student Results', icon: UserCircle, path: '/teacher/results' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/teacher/analytics' },
  { id: 'subscription', label: 'Subscription', icon: CreditCard, path: '/teacher/subscription' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/teacher/settings' },
]

/** Resolve the highlighted nav item from the current URL (e.g. /teacher/courses/5 -> courses). */
export function teacherNavIdForPath(pathname: string): string {
  const match = teacherNavItems.find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
  )
  return match ? match.id : ''
}

export default function TeacherSidebar({ onLogout }: { onLogout?: () => void }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const activeId = teacherNavIdForPath(location.pathname)

  const handleLogout = () => {
    if (onLogout) {
      onLogout()
      return
    }
    logout()
  }

  return (
    <aside
      className={`${
        isCollapsed ? 'w-20' : 'w-60'
      } sidebar-premium transition-all duration-300 hidden md:flex flex-col relative z-10`}
    >
      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">QuizGenius</span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label="Toggle sidebar"
          className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#64748B] hover:text-white"
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {teacherNavItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`sidebar-item ${activeId === item.id ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5" />
              {!isCollapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/6">
        <div className="flex items-center space-x-3 p-3 bg-[#111118] rounded-xl">
          <UserAvatar className="w-10 h-10" />
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user?.full_name || 'Teacher'}
              </p>
              <p className="text-xs text-[#64748B] truncate">Teacher</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#64748B] hover:text-white"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}