import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import {
  fetchSubscriptionUsage,
  usageMetrics,
  type SubscriptionUsage,
} from '../utils/subscription'

interface PlanUsageCardProps {
  /** 'teacher' spends the quota on generated quizzes, 'student' on completed attempts. */
  role: 'teacher' | 'student'
  /** Called after a successful refresh so parents can re-sync their own data. */
  onUsageChange?: (usage: SubscriptionUsage) => void
  className?: string
}

/**
 * Real monthly quota for the signed-in account.
 *
 * Everything shown here comes from GET /subscription/usage, which counts actual
 * quiz-generation records or completed attempts. Nothing is hard-coded.
 */
export default function PlanUsageCard({ role, onUsageChange, className = '' }: PlanUsageCardProps) {
  const [usage, setUsage] = useState<SubscriptionUsage | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const label = role === 'student' ? 'Monthly Quiz Attempts' : 'Monthly Quiz Generations'

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchSubscriptionUsage()
      setUsage(data)
      setFailed(false)
      onUsageChange?.(data)
    } catch {
      // Never invent numbers - show nothing rather than a fake 0 of 7.
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [onUsageChange])

  useEffect(() => {
    load()
  }, [load])

  const { limit, used, remaining, percent, atLimit, unit, remainingLabel } = usageMetrics(
    usage,
    role === 'student' ? 'quiz attempts' : 'quiz generations'
  )

  return (
    <div className={`rounded-2xl border border-[#6366F1]/20 bg-gradient-to-b from-[#6366F1]/[0.07] to-[#6366F1]/[0.02] p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Current Plan
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-white">
              {loading ? '—' : usage ? usage.plan_name : '—'}
            </h2>
            {!loading && usage && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-2.5 py-1 text-xs font-semibold text-[#A5B4FC]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1]" />
                {usage.monthly_price === 0 ? 'Free plan' : 'Active'}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            {usage
              ? `Rs. ${usage.monthly_price.toLocaleString()}${
                  usage.monthly_price > 0 ? ' / month' : ''
                } · usage counted since ${usage.period_start}`
              : 'Loading your plan…'}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {label}
          </p>
          <p className="mt-1 text-2xl font-bold text-white">
            {loading ? '—' : usage ? `${used} / ${limit}` : '—'}
            {!loading && usage && (
              <span className="ml-1.5 text-sm font-medium text-[#64748B]">used</span>
            )}
          </p>
        </div>
      </div>

      {failed && !loading && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
          <p className="text-sm text-red-300">
            Usage could not be loaded right now.
          </p>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] hover:bg-white/10 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {!failed && (
        <>
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
              <span>Monthly {label.replace('Monthly ', '')}</span>
              <span>
                {loading ? '—' : remainingLabel}
              </span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-white/5"
              role="progressbar"
              aria-valuenow={used}
              aria-valuemin={0}
              aria-valuemax={limit}
              aria-label={label}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: loading ? '0%' : `${percent}%` }}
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
          </div>

          {atLimit && (
            <div className="mt-5 flex flex-wrap items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-400" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-amber-200">
                  {role === 'student'
                    ? 'Monthly quiz attempt limit reached.'
                    : 'Monthly quiz generation limit reached.'}
                </p>
                <p className="mt-0.5 text-sm text-amber-300/90">
                  You have used {used} of {limit} {unit} this month. Upgrade your
                  plan to continue.
                </p>
              </div>
            </div>
          )}

          {!atLimit && !loading && remaining <= 2 && (
            <p className="mt-5 flex items-center gap-2 text-xs text-[#64748B]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
              You can still create {remaining} more {remaining === 1 ? 'quiz' : 'quizzes'} this month.
            </p>
          )}

          <p className="mt-5 text-xs text-[#64748B]">
            The plan limits how many <span className="text-[#94A3B8]">quizzes</span>{' '}
            you use each month. There is no limit on the number of questions
            inside a quiz on any plan.{' '}
            <Link
              to={role === 'student' ? '/student/subscription' : '/teacher/subscription'}
              className="text-[#818CF8] hover:text-[#A5B4FC]"
            >
              Upgrade plan
            </Link>
          </p>
        </>
      )}
    </div>
  )
}
