import { motion } from 'framer-motion'
import { ANNUAL_DISCOUNT_BADGE } from '../config/plans'

interface PlanPeriodToggleProps {
  isAnnual: boolean
  onToggle: () => void
}

/**
 * Monthly / Annual switch shared by the public Pricing page and the Teacher
 * Subscription page so both behave identically.
 */
export default function PlanPeriodToggle({ isAnnual, onToggle }: PlanPeriodToggleProps) {
  return (
    <div className="flex items-center justify-center space-x-4">
      <span className={`text-sm font-medium ${!isAnnual ? 'text-white' : 'text-[#64748B]'}`}>
        Monthly
      </span>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isAnnual}
        aria-label="Toggle annual billing"
        className={`relative w-14 h-7 rounded-full transition-all duration-300 focus:outline-none ${
          isAnnual ? 'bg-gradient-to-r from-[#6366F1] to-[#06B6D4]' : 'bg-white/10'
        }`}
      >
        <motion.div
          animate={{ x: isAnnual ? 28 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
        />
      </button>
      <span className={`text-sm font-medium ${isAnnual ? 'text-white' : 'text-[#64748B]'}`}>
        Annual
      </span>
      {isAnnual && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-white/10 text-cyan-400 px-3 py-1 rounded-full text-xs font-semibold border border-cyan-400/20"
        >
          {ANNUAL_DISCOUNT_BADGE}
        </motion.span>
      )}
    </div>
  )
}