import { api } from '../utils/api'

/**
 * Real monthly usage reported by the backend.
 *
 * `unit` is 'quiz generations' for teachers and 'quiz attempts' for students.
 * The same numeric limit applies to both roles.
 */
export interface SubscriptionUsage {
  plan: string
  plan_name: string
  monthly_limit: number
  used: number
  remaining: number
  unit: string
  period_start: string
  monthly_price: number
}

/**
 * The backend returns 402 with this payload when a plan's monthly quota is
 * exhausted, so the UI can explain the block instead of showing a generic error.
 */
export interface QuotaErrorDetail {
  message: string
  usage_text: string
  plan: string
  plan_name: string
  limit: number
  used: number
  remaining: number
  unit: string
}

export const QUOTA_STATUS = 402

/**
 * Derived quota numbers, shared by every component that displays usage.
 *
 * Both the dashboard usage strip and PlanUsageCard used to compute these by
 * hand, which let the same real data render two different "remaining" strings.
 * Computing them in one place keeps the wording and thresholds identical.
 */
export interface UsageMetrics {
  limit: number
  used: number
  remaining: number
  /** Capped at 100 for progress-bar widths. */
  percent: number
  /** True only when real usage says the quota is exhausted. */
  atLimit: boolean
  unit: string
  /** Ready-to-render sentence describing what is left this month. */
  remainingLabel: string
}

/** Derive display numbers from real usage. Never invents values. */
export function usageMetrics(
  usage: SubscriptionUsage | null,
  fallbackUnit = 'quiz attempts'
): UsageMetrics {
  const limit = usage?.monthly_limit ?? 0
  const used = usage?.used ?? 0
  const remaining = usage?.remaining ?? 0
  return {
    limit,
    used,
    remaining,
    percent: limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0,
    atLimit: Boolean(usage) && remaining <= 0,
    unit: usage?.unit ?? fallbackUnit,
    remainingLabel: `${remaining} ${
      remaining === 1 ? 'quiz' : 'quizzes'
    } remaining this month`,
  }
}

/** Read real usage for the authenticated user. Never trust a client-supplied id. */
export async function fetchSubscriptionUsage(): Promise<SubscriptionUsage> {
  const response = await api.get('/subscription/usage')
  return response.data as SubscriptionUsage
}

/**
 * Detect a quota response from any axios error.
 * Returns the parsed detail, or null when the failure is unrelated to limits.
 */
export function getQuotaError(error: any): QuotaErrorDetail | null {
  if (error?.response?.status !== QUOTA_STATUS) return null
  const detail = error?.response?.data?.detail
  if (!detail || typeof detail !== 'object' || !detail.usage_text) return null
  return detail as QuotaErrorDetail
}
