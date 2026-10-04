import { Link } from 'react-router-dom'
import { CreditCard } from 'lucide-react'
import { motion } from 'framer-motion'
import { usageMetrics, type SubscriptionUsage } from '../../utils/subscription'

interface DashboardUsageCardProps {
  /** `null` while loading or if the usage request failed - nothing is invented. */
  usage: SubscriptionUsage | null
  loading?: boolean
  /** Where the "View Plan" action points, e.g. /student/subscription. */
  ctaTo: string
  className?: string
}

/**
 * Compact real-usage strip for dashboards. Same data source as PlanUsageCard
 * (GET /subscription/usage) and the same accent styling, sized to sit in a
 * dashboard header instead of taking a full section.
 */
export default function DashboardUsageCard({
  usage,
  loading = false,
  ctaTo,
  className = '',
}: DashboardUsageCardProps) {
  const { limit, used, percent, atLimit, unit, remainingLabel } = usageMetrics(usage)

  return (
    <section
      className={`rounded-2xl border border-[#6366F1]/20 bg-gradient-to-b from-[#6366F1]/[0.07] to-[#6366F1]/[0.02] p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="metric-icon text-[#818CF8] !mb-0">
            <CreditCard className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {loading ? 'Loading plan…' : usage ? `${usage.plan_name} Plan` : 'Plan unavailable'}
            </p>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              {loading
                ? 'Checking this month’s usage'
                : usage
                  ? `${used} / ${limit} ${unit} used this month`
                  : 'Usage could not be loaded'}
            </p>
          </div>
        </div>

        <Link
          to={ctaTo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#6366F1]/30 bg-[#6366F1]/10 px-3.5 py-2 text-xs font-semibold text-[#A5B4FC] hover:bg-[#6366F1]/20 hover:text-white transition-colors"
        >
          View Plan
        </Link>
      </div>

      {!loading && usage && (
        <>
          <div
            className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/5"
            role="progressbar"
            aria-valuenow={used}
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-label={`${unit} used this month`}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                atLimit
                  ? 'bg-gradient-to-r from-[#EF4444] to-[#F59E0B]'
                  : percent >= 75
                    ? 'bg-gradient-to-r from-[#F59E0B] to-[#6366F1]'
                    : 'bg-gradient-to-r from-[#6366F1] to-[#06B6D4]'
              }`}
            />
          </div>
          <p className="mt-2 text-xs text-[#64748B]">{remainingLabel}</p>
        </>
      )}
    </section>
  )
}