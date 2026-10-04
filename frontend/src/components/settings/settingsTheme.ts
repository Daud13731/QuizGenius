/**
 * Shared visual tokens for QuizGenius settings screens.
 *
 * These are the exact class strings the Teacher Settings page renders, lifted
 * into one module so the Student Settings page builds the identical dark cards,
 * inputs, labels and buttons instead of maintaining a second, drifting copy.
 * Purely presentational: nothing here talks to the API or the session.
 */

/** Upload rules shared by every profile-photo control (mirrors the backend). */
export const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const settingsInputClass =
  'w-full rounded-xl bg-[#111118] border border-white/10 px-4 py-3 text-sm sm:text-[15px] text-white placeholder-[#64748B] outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 disabled:opacity-60 disabled:cursor-not-allowed'

export const settingsCardClass =
  'rounded-2xl border border-[#6366F1]/20 bg-gradient-to-b from-[#6366F1]/[0.07] to-[#6366F1]/[0.02] shadow-[0_10px_30px_-16px_rgba(99,102,241,0.55)] p-5 sm:p-6'

export const settingsLabelClass =
  'block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2'

export const settingsPrimaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60'

export const settingsDangerButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-red-500/40 hover:text-red-400'

export const settingsSpinnerClass =
  'rounded-full border-2 border-white/40 border-t-white animate-spin'

/** Compact button used for in-card actions (photo upload/remove). */
export const settingsInlineButtonClass =
  'inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-white transition hover:border-[#6366F1]/60 hover:bg-white/10 disabled:opacity-60'

export const settingsInlineDangerButtonClass =
  'inline-flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-sm font-medium text-[#94A3B8] transition hover:border-red-500/40 hover:text-red-400'

/**
 * Underlined settings tab button. Settings navigation lives inside the content
 * area on every settings screen, not in the sidebar.
 */
export function settingsTabClass(isActive: boolean): string {
  return `flex items-center gap-2 px-3.5 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-200 ${
    isActive
      ? 'border-[#6366F1] text-white'
      : 'border-transparent text-[#64748B] hover:text-[#94A3B8] hover:border-white/20'
  }`
}