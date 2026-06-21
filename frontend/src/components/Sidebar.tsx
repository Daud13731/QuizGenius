import { useState } from 'react'
import { ChevronLeft, ChevronRight, LogOut, BookOpen } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

interface SidebarProps {
  isCollapsed: boolean
  setIsCollapsed: (collapsed: boolean) => void
  activeTab: string
  setActiveTab: (tab: string) => void
  menuItems: Array<{
    id: string
    label: string
    icon: React.ReactNode
    path: string
  }>
}

export default function Sidebar({
  isCollapsed,
  setIsCollapsed,
  activeTab,
  setActiveTab,
  menuItems
}: SidebarProps) {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
  }

  return (
    <aside
      className={`sidebar-premium transition-all duration-300 hidden md:flex flex-col relative`}
      style={{ width: isCollapsed ? '80px' : '200px', flexShrink: 0 }}
    >
      {/* Logo */}
      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">
              QuizGenius
            </span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#64748B] hover:text-white flex-shrink-0"
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <a
            key={item.id}
            href={item.path}
            className={`sidebar-item ${
              activeTab === item.id ? 'active' : ''
            }`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            {!isCollapsed && <span className="font-medium">{item.label}</span>}
          </a>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-2.5 border-t border-white/6 border-opacity-60">
        <div className="flex items-center space-x-2.5 p-2.5 bg-[#111118] rounded-xl">
          <div className="w-8 h-8 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
            {user?.full_name?.charAt(0) || 'T'}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p
                className="text-base font-semibold text-white truncate"
                style={{ fontSize: '13px' }}
              >
                {user?.full_name || 'Teacher'}
              </p>
              <p
                className="text-sm text-[#64748B] truncate"
                style={{ fontSize: '11px' }}
              >
                Teacher
              </p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-1.5 hover:bg-white/5 rounded-lg transition-colors text-[#64748B] hover:text-white flex-shrink-0"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
