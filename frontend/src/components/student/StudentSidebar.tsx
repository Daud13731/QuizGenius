import {
  BookOpen,
  CreditCard,
  FileText,
  LayoutDashboard,
  Settings,
  Trophy,
} from 'lucide-react'
import type { DashboardNavItem } from '../dashboard/DashboardSidebar'

/**
 * Single source of truth for Student navigation. The DashboardShell renders
 * DashboardSidebar with this list, so every student page highlights exactly one
 * item from the same set.
 */
export const studentNavItems: DashboardNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/student/dashboard' },
  { id: 'courses', label: 'My Courses', icon: BookOpen, path: '/student/courses' },
  {
    id: 'quizzes',
    label: 'Available Quizzes',
    icon: FileText,
    path: '/student/quizzes',
  },
  {
    id: 'results',
    label: 'My Results',
    icon: Trophy,
    path: '/student/results',
  },
  { id: 'subscription', label: 'Subscription', icon: CreditCard, path: '/student/subscription' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/student/settings' },
]