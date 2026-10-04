import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface DashboardStatCardProps {
  label: string
  /** Rendered as the headline. Pass `null` when there is genuinely no data yet. */
  value: ReactNode
  icon: ReactNode
  iconClassName?: string
  /** Small note under the label, e.g. why a value is unavailable. */
  hint?: string
  index?: number
}

/**
 * Single stat tile for dashboard metric grids. Uses the same `.metric-card` /
 * `.metric-icon` treatment as the Teacher Dashboard so both dashboards read
 * identically.
 */
export default function DashboardStatCard({
  label,
  value,
  icon,
  iconClassName = 'text-[#818CF8]',
  hint,
  index = 0,
}: DashboardStatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="metric-card"
    >
      <div className="flex items-center justify-between mb-4 gap-3">
        <span className={`metric-icon ${iconClassName}`}>{icon}</span>
        <span className="text-2xl font-bold text-white text-right">{value}</span>
      </div>
      <p className="text-[#94A3B8]">{label}</p>
      {hint && <p className="mt-1 text-xs text-[#64748B]">{hint}</p>}
    </motion.div>
  )
}