/**
 * Single source of truth for QuizGenius plans and pricing.
 *
 * Both the public Pricing page (components/PricingPlans.tsx) and the Teacher
 * Subscription page (pages/teacher/Subscription.tsx) render these values, so the
 * two pages can never show different prices or features.
 *
 * Prices are in PKR (Rs), matching the public Pricing page.
 */
export type PlanId = 'free' | 'pro' | 'institution'

export interface PlanFeature {
  text: string
  included: boolean
}

export interface Plan {
  id: PlanId
  /** Display name, e.g. "PRO". */
  name: string
  /** Higher tier = upgrade, lower tier = downgrade. */
  tier: number
  monthlyPrice: number
  /** Per-month price when billed annually. */
  annualPrice: number
  /** Total charged once per year. */
  annualTotal: number
  /**
   * Monthly quiz allowance. These are QUIZ limits, never question limits:
   * a teacher spends one unit per generated quiz and a student spends one unit
   * per completed attempt, no matter how many questions that quiz contains.
   */
  quizLimit: number
  description: string
  features: PlanFeature[]
  notIncluded?: string[]
  cta: string
  popular: boolean
}

export const ANNUAL_DISCOUNT_BADGE = '2 Months Free'

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'FREE',
    tier: 0,
    monthlyPrice: 0,
    annualPrice: 0,
    annualTotal: 0,
    quizLimit: 10,
    description: 'Perfect for trying out QuizGenius',
    features: [
      { text: '10 quizzes per month', included: true },
      { text: 'Unlimited questions per quiz', included: true },
      { text: 'Basic analytics', included: true },
      { text: 'Email support', included: true },
    ],
    notIncluded: [
      'Advanced analytics',
      'Question bank',
      'Priority support',
      'More than 10 quizzes a month',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    id: 'pro',
    name: 'PRO',
    tier: 1,
    monthlyPrice: 1500,
    annualPrice: 1250,
    annualTotal: 15000,
    quizLimit: 40,
    description: 'For individual teachers who need more power',
    features: [
      { text: '40 quizzes per month', included: true },
      { text: 'Unlimited questions per quiz', included: true },
      { text: 'Unlimited PDF uploads', included: true },
      { text: 'Advanced analytics dashboard', included: true },
      { text: 'Question bank', included: true },
      { text: 'Priority support', included: true },
      { text: 'Custom branding', included: true },
    ],
    cta: 'Start Pro Trial',
    popular: true,
  },
  {
    id: 'institution',
    name: 'INSTITUTION',
    tier: 2,
    monthlyPrice: 3000,
    annualPrice: 2500,
    annualTotal: 30000,
    quizLimit: 100,
    description: 'For schools and universities',
    features: [
      { text: '100 quizzes per month', included: true },
      { text: 'Unlimited questions per quiz', included: true },
      { text: 'Everything in Pro, unlimited', included: true },
      { text: 'Up to 20 teacher accounts', included: true },
      { text: 'Custom branding & domain', included: true },
      { text: 'API access', included: true },
      { text: 'Dedicated support', included: true },
      { text: 'SSO integration', included: true },
      { text: 'White-label options', included: true },
    ],
    cta: 'Contact Sales',
    popular: false,
  },
]

export function getPlanById(id: PlanId): Plan {
  return PLANS.find((plan) => plan.id === id) || PLANS[0]
}

/** Price shown for a plan in the current billing period. */
export function getPlanDisplayPrice(plan: Plan, isAnnual: boolean): number {
  return isAnnual ? plan.annualPrice : plan.monthlyPrice
}

/**
 * Resolve the plan an account is actually on.
 *
 * The API resolves this from the stored `subscription_plan` column and already
 * reports 'free' for accounts that have no plan stored. Anything unexpected
 * falls back to 'free' so the client can never over-report a limit. No plan is
 * ever changed from the frontend.
 */
export function resolveCurrentPlanId(user?: { subscription_plan?: string | null } | null): PlanId {
  const reported = user?.subscription_plan?.toLowerCase()
  if (reported === 'pro' || reported === 'institution' || reported === 'free') {
    return reported
  }
  return 'free'
}