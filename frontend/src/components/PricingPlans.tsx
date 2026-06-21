import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import PaymentPopup from './PaymentPopup'
import { useAuth } from '../contexts/AuthContext'

export default function PricingPlans() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [isAnnual, setIsAnnual] = useState(false)
  const [showPaymentPopup, setShowPaymentPopup] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; amount: number } | null>(null)

  const plans = [
    {
      name: 'FREE',
      monthlyPrice: 0,
      annualPrice: 0,
      description: 'Perfect for trying out QuizGenius',
      features: [
        { text: '3 PDFs per month', included: true },
        { text: 'Up to 10 questions per quiz', included: true },
        { text: 'Basic analytics', included: true },
        { text: 'Email support', included: true },
      ],
      notIncluded: [
        'Advanced analytics',
        'Question bank',
        'Priority support',
        'Unlimited quizzes',
      ],
      cta: 'Get Started',
      popular: false,
    },
    {
      name: 'PRO',
      monthlyPrice: 3000,
      annualPrice: 2400,
      description: 'For individual teachers who need more power',
      features: [
        { text: 'Unlimited PDF uploads', included: true },
        { text: 'Up to 50 questions per quiz', included: true },
        { text: 'Advanced analytics dashboard', included: true },
        { text: 'Question bank', included: true },
        { text: 'Priority support', included: true },
        { text: 'Custom branding', included: true },
      ],
      cta: 'Start Pro Trial',
      popular: true,
    },
    {
      name: 'INSTITUTION',
      monthlyPrice: 10000,
      annualPrice: 8000,
      description: 'For schools and universities',
      features: [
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

  const handlePlanClick = (plan: typeof plans[0]) => {
    if (plan.monthlyPrice === 0) {
      if (user) {
        navigate(user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard')
      } else {
        navigate('/register')
      }
    } else {
      const amount = isAnnual ? plan.annualPrice : plan.monthlyPrice
      setSelectedPlan({ name: plan.name, amount })
      setShowPaymentPopup(true)
    }
  }

  const handlePaymentSuccess = () => {
    if (selectedPlan) {
      if (user) {
        navigate(user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard')
      } else {
        navigate('/register')
      }
    }
  }

  return (
    <>
      <section className="relative py-24 overflow-hidden" style={{ background: '#0A0A0F' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-[#6366F1] rounded-full mix-blend-multiply filter blur-[120px] opacity-10 animate-orb-float"></div>
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-[#06B6D4] rounded-full mix-blend-multiply filter blur-[100px] opacity-8 animate-orb-float" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-[#8B5CF6] rounded-full mix-blend-multiply filter blur-[110px] opacity-8 animate-orb-float" style={{ animationDelay: '4s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-sm font-medium text-[#818CF8] mb-6">
              Pricing Plans
            </span>
            <h2 className="text-h1 font-bold text-white mb-4">
              Simple, <span className="bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">Transparent</span> Pricing
            </h2>
            <p className="text-body text-[#94A3B8] max-w-2xl mx-auto">
              Choose the plan that fits your needs. All plans include a 14-day free trial.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex items-center justify-center space-x-4 mb-16"
          >
            <span className={`text-sm font-medium ${!isAnnual ? 'text-white' : 'text-[#64748B]'}`}>
              Monthly
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative w-14 h-7 rounded-full transition-all duration-300 focus:outline-none ${
                isAnnual 
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#06B6D4]' 
                  : 'bg-white/10'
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
                Save 20%
              </motion.span>
            )}
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
            {plans.map((plan, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={`relative group ${plan.popular ? 'scale-105 md:scale-110 z-10' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 z-20">
                    <div className="bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white px-6 py-2 rounded-full text-xs font-bold shadow-lg shadow-indigo-500/25 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                      MOST POPULAR
                    </div>
                  </div>
                )}

                <div className={`relative h-full flex flex-col ${
                  plan.popular
                    ? 'bg-gradient-to-b from-white/8 to-white/3 border-2 border-[#6366F1]/50'
                    : 'bg-white/5 border border-white/10'
                } rounded-2xl p-8 transition-all duration-500 backdrop-blur-xl overflow-hidden`}
                style={{
                  boxShadow: plan.popular 
                    ? '0 0 40px rgba(99, 102, 241, 0.25), 0 20px 60px rgba(0, 0, 0, 0.4)' 
                    : '0 10px 30px rgba(0, 0, 0, 0.2)',
                }}
                >
                  {plan.popular && (
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#6366F1] rounded-full filter blur-[60px] opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
                  )}

                  <div className="text-center mb-8">
                    <h3 className={`text-2xl font-bold mb-2 ${
                      plan.popular ? 'text-white' : 'text-white/80'
                    }`}>
                      {plan.name}
                    </h3>
                    <p className="text-sm text-[#94A3B8] mb-6">{plan.description}</p>
                    <div className="flex items-baseline justify-center">
                      <span className={`text-5xl font-extrabold ${
                        plan.popular ? 'bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent' : 'text-white'
                      }`}>
                        Rs.{isAnnual ? plan.annualPrice : plan.monthlyPrice}
                      </span>
                      {plan.monthlyPrice > 0 && (
                        <span className="text-[#64748B] ml-2 text-base">/month</span>
                      )}
                    </div>
                    {isAnnual && plan.monthlyPrice > 0 && (
                      <p className="text-xs text-[#64748B] mt-2">billed annually</p>
                    )}
                  </div>

                  <ul className="space-y-4 mb-8 flex-1">
                    {plan.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start group/item">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 flex-shrink-0 mt-0.5 ${
                          plan.popular 
                            ? 'bg-gradient-to-r from-[#6366F1] to-[#06B6D4]' 
                            : 'bg-white/10'
                        }`}>
                          <Check className={`w-3 h-3 ${
                            plan.popular ? 'text-white' : 'text-[#10B981]'
                          }`} />
                        </div>
                        <span className={`text-sm ${
                          plan.popular ? 'text-white' : 'text-[#94A3B8]'
                        } group-hover/item:text-white transition-colors`}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                    {plan.notIncluded?.map((item, niIdx) => (
                      <li key={niIdx} className="flex items-start opacity-40">
                        <div className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                          <X className="w-3 h-3 text-[#64748B]" />
                        </div>
                        <span className="text-sm text-[#64748B]">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handlePlanClick(plan)}
                    className={`w-full py-3.5 rounded-xl font-semibold transition-all duration-300 transform ${
                      plan.popular
                        ? 'bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white hover:shadow-lg hover:shadow-indigo-500/30 hover:scale-[1.02]'
                        : 'border border-white/15 text-white/80 hover:bg-white/10 hover:scale-[1.02]'
                    }`}
                  >
                    {plan.cta}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <PaymentPopup
        isOpen={showPaymentPopup}
        onClose={() => setShowPaymentPopup(false)}
        planName={selectedPlan?.name || ''}
        amount={selectedPlan?.amount || 0}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  )
}