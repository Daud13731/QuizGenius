import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface DashboardEmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
}

/** Honest empty state for dashboard sections with no real rows yet. */
export default function DashboardEmptyState({
  icon,
  title,
  description,
}: DashboardEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10">
      <div className="w-12 h-12 rounded-2xl bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center">
        {icon}
      </div>
      <p className="mt-4 text-white font-medium">{title}</p>
      {description && (
        <p className="mt-1 text-sm text-[#64748B] max-w-sm">{description}</p>
      )}
    </div>
  )
}

export function DashboardSectionLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-sm text-[#64748B]">
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-5 h-5 border-2 border-[#6366F1] border-t-transparent rounded-full"
      />
      {label}
    </div>
  )
}