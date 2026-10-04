import { useEffect, useState } from 'react'
import { Check, FileText, GraduationCap, Info, Users, X } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../utils/api'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'
import PaymentPopup from '../../components/PaymentPopup'
import PlanPeriodToggle from '../../components/PlanPeriodToggle'
import PlanUsageCard from '../../components/PlanUsageCard'
import {
  PLANS,
  getPlanById,
  getPlanDisplayPrice,
  resolveCurrentPlanId,
  type Plan,
} from '../../config/plans'

interface Usage {
  totalQuizzes: number
  totalCourses: number
  activeStudents: number
}

const EMPTY_USAGE: Usage = {
  totalQuizzes: 0,
  totalCourses: 0,
  activeStudents: 0,
}

export default function TeacherSubscription() {
  const { user } = useAuth()
  const [isAnnual, setIsAnnual] = useState(false)
  const [usage, setUsage] = useState<Usage>(EMPTY_USAGE)
  const [loadingUsage, setLoadingUsage] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)

  // The plan is read from the authenticated account only. The API resolves the
  // stored value and reports 'free' when an account has none.
  const currentPlan = getPlanById(resolveCurrentPlanId(user))

  // All-time counts only. The monthly quiz quota is owned by PlanUsageCard,
  // which reads it from the backend so the number can never be guessed here.
  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const metricsRes = await api.get('/teacher/dashboard/metrics')
        if (!active) return
        setUsage({
          totalQuizzes: metricsRes.data?.total_quizzes ?? 0,
          totalCourses: metricsRes.data?.total_courses ?? 0,
          activeStudents: metricsRes.data?.active_students ?? 0,
        })
      } catch (error) {
        // Counts are informational only; leave the zeros if the request fails.
      } finally {
        if (active) setLoadingUsage(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const handlePlanAction = (plan: Plan) => {
    if (plan.id === currentPlan.id) return

    if (plan.tier > currentPlan.tier) {
      // Reuses the existing manual payment flow. The plan is only changed by the
      // QuizGenius team after the payment is verified - never from this click.
      setSelectedPlan(plan)
      return
    }

    toast('Downgrades are handled by the QuizGenius team. Contact support to move to a lower plan.')
  }

  const usageItems = [
    { label: 'Quizzes created', value: usage.totalQuizzes, icon: FileText },
    { label: 'Courses', value: usage.totalCourses, icon: GraduationCap },
    { label: 'Enrolled students', value: usage.activeStudents, icon: Users },
  ]

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Subscription</h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Your current plan, real usage and the plans available to you.
            </p>

            {/* ── Real monthly quiz quota ─────────────────────────────────── */}
            <div className="mt-6">
              <PlanUsageCard
                role="teacher"
                className="shadow-[0_10px_30px_-16px_rgba(99,102,241,0.55)]"
              />
            </div>

            {/* ── Current Subscription ─────────────────────────────────────── */}
            <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Current Subscription
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-bold text-white">{currentPlan.name}</h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-2.5 py-1 text-xs font-semibold text-[#A5B4FC]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1]" />
                      {currentPlan.monthlyPrice === 0 ? 'Free plan' : 'Active'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#94A3B8]">
                    Rs. {getPlanDisplayPrice(currentPlan, isAnnual).toLocaleString()}
                    {currentPlan.monthlyPrice > 0 ? ' / month' : ''}
                    {isAnnual && currentPlan.monthlyPrice > 0
                      ? ` · Rs. ${currentPlan.annualTotal.toLocaleString()} billed yearly`
                      : ''}
                  </p>
                  <p className="mt-3 max-w-xl text-sm text-[#64748B]">
                    {currentPlan.monthlyPrice === 0
                      ? 'This account has no paid subscription. Upgrade below to unlock higher limits.'
                      : 'Your plan renews manually after each verified payment.'}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Quizzes per month
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {currentPlan.quizLimit}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">Unlimited questions</p>
                </div>
              </div>

              {/* Real usage only - PDF uploads are not stored, so they are not listed */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {usageItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-[#111118] px-4 py-3"
                    >
                      <div className="flex items-center gap-2 text-[#64748B]">
                        <Icon className="w-4 h-4" />
                        <span className="text-xs font-medium">{item.label}</span>
                      </div>
                      <p className="mt-1.5 text-xl font-semibold text-white">
                        {loadingUsage ? '—' : item.value.toLocaleString()}
                      </p>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* ── Available Plans ─────────────────────────────────────────── */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-white">Available Plans</h2>
              <PlanPeriodToggle isAnnual={isAnnual} onToggle={() => setIsAnnual(!isAnnual)} />
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-3">
              {PLANS.map((plan) => {
                const isCurrent = plan.id === currentPlan.id
                const isUpgrade = plan.tier > currentPlan.tier
                const price = getPlanDisplayPrice(plan, isAnnual)
                const featured = plan.popular && !isCurrent

                return (
                  <div
                    key={plan.id}
                    className={`relative flex flex-col rounded-2xl border p-5 sm:p-6 transition-colors ${
                      isCurrent
                        ? 'border-[#6366F1]/50 bg-gradient-to-b from-[#6366F1]/[0.10] to-[#6366F1]/[0.02]'
                        : featured
                          ? 'border-[#6366F1]/30 bg-white/[0.03]'
                          : 'border-white/10 bg-white/[0.02]'
                    }`}
                  >
                    {isCurrent && (
                      <span className="absolute -top-3 left-5 rounded-full border border-[#6366F1]/40 bg-[#1A1A2E] px-3 py-1 text-[11px] font-bold tracking-wide text-[#A5B4FC]">
                        CURRENT PLAN
                      </span>
                    )}
                    {!isCurrent && plan.popular && (
                      <span className="absolute -top-3 left-5 rounded-full border border-cyan-400/25 bg-[#1A1A2E] px-3 py-1 text-[11px] font-bold tracking-wide text-cyan-300">
                        MOST POPULAR
                      </span>
                    )}

                    <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                    <p className="mt-1 text-sm text-[#64748B]">{plan.description}</p>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-white">
                        Rs. {price.toLocaleString()}
                      </span>
                      {plan.monthlyPrice > 0 && (
                        <span className="text-sm text-[#64748B]">/month</span>
                      )}
                    </div>
                    {isAnnual && plan.monthlyPrice > 0 && (
                      <p className="mt-1 text-xs text-[#64748B]">
                        Rs. {plan.annualTotal.toLocaleString()} billed yearly
                      </p>
                    )}

                    <ul className="mt-5 flex-1 space-y-2.5">
                      {plan.features.map((feature) => (
                        <li key={feature.text} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#6366F1]/15">
                            <Check className="w-2.5 h-2.5 text-[#818CF8]" />
                          </span>
                          <span className="text-sm text-[#94A3B8]">{feature.text}</span>
                        </li>
                      ))}
                      {plan.notIncluded?.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 opacity-50">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/5">
                            <X className="w-2.5 h-2.5 text-[#64748B]" />
                          </span>
                          <span className="text-sm text-[#64748B]">{item}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => handlePlanAction(plan)}
                      disabled={isCurrent}
                      className={`mt-6 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        isCurrent
                          ? 'cursor-default border border-[#6366F1]/30 bg-[#6366F1]/10 text-[#A5B4FC]'
                          : isUpgrade
                            ? 'bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white hover:brightness-110'
                            : 'border border-white/15 bg-white/5 text-white/80 hover:border-white/25 hover:bg-white/10'
                      }`}
                    >
                      {isCurrent
                        ? 'Current Plan'
                        : isUpgrade
                          ? `Upgrade to ${plan.name.charAt(0) + plan.name.slice(1).toLowerCase()}`
                          : 'Downgrade'}
                    </button>
                  </div>
                )
              })}
            </div>

            <section className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#64748B]" />
              <p className="text-sm text-[#64748B]">
                Plan changes are made by the QuizGenius team after your payment is verified.
                Submitting a payment request does not change your plan automatically.
              </p>
            </section>
          </motion.div>
        </div>
      </main>

      <PaymentPopup
        isOpen={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
        planName={selectedPlan?.name || ''}
        amount={selectedPlan ? (isAnnual ? selectedPlan.annualTotal : selectedPlan.monthlyPrice) : 0}
        onPaymentSuccess={() => {
          setSelectedPlan(null)
          toast.success('Payment request submitted. Your plan updates after verification.')
        }}
      />
    </div>
  )
}