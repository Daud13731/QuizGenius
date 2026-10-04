import { useEffect, useState } from 'react'
import { X, Wallet, Copy, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface PaymentPopupProps {
  isOpen: boolean
  onClose: () => void
  planName: string
  amount: number
  onPaymentSuccess: () => void
}

const paymentMethods = [
  { name: 'Easypaisa', color: '#00BBF0' },
  { name: 'JazzCash', color: '#00B365' },
  { name: 'Payoneer', color: '#FF6B00' },
]

export default function PaymentPopup({ 
  isOpen, 
  onClose, 
  planName, 
  amount, 
  onPaymentSuccess 
}: PaymentPopupProps) {
  const [copiedMobile, setCopiedMobile] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', handleEscape)
    }
    return () => {
      document.body.style.overflow = 'unset'
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  const handlePayment = () => {
    setShowSuccess(true)
  }

  const handleSuccessClose = () => {
    setShowSuccess(false)
    onPaymentSuccess()
    onClose()
  }

  const copyToClipboard = (text: string, type: 'mobile' | 'email') => {
    navigator.clipboard.writeText(text)
    if (type === 'mobile') {
      setCopiedMobile(true)
      setTimeout(() => setCopiedMobile(false), 2000)
    } else {
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[65] flex items-start justify-center pt-20 px-4 pb-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="relative bg-[#0D0D14] border border-white/10 rounded-2xl p-8 max-w-lg w-full shadow-2xl max-h-[calc(100vh-8rem)] overflow-y-auto"
            style={{
              boxShadow: '0 0 40px rgba(99, 102, 241, 0.25), 0 20px 60px rgba(0, 0, 0, 0.5)',
            }}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-[#64748B] hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#06B6D4] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Complete Your Subscription Payment</h3>
              <p className="text-[#94A3B8]">{planName} Plan Subscription</p>
            </div>

            {/* Payment Methods Row */}
            <div className="flex justify-center gap-4 mb-6">
              {paymentMethods.map((method) => (
                <div
                  key={method.name}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-2 text-center transition-all hover:border-white/20"
                >
                  <span 
                    className="text-sm font-semibold"
                    style={{ color: method.color }}
                  >
                    {method.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Amount Card */}
            <div className="bg-gradient-to-r from-[#6366F1]/10 to-[#06B6D4]/10 border border-[#6366F1]/30 rounded-xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[#94A3B8]">Amount to Pay</span>
                <span className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">
                  Rs. {amount.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">One-time payment for subscription</p>
            </div>

            {/* Payment Details Card */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6">
              <h4 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-gradient-to-r from-[#6366F1] to-[#06B6D4] rounded-full"></span>
                Send Payment To
              </h4>
              
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <p className="text-[#64748B] text-xs uppercase tracking-wider mb-1">Account Name</p>
                  <p className="text-white font-medium">Daud Khan</p>
                </div>
                <div className="flex-1">
                  <p className="text-[#64748B] text-xs uppercase tracking-wider mb-1">Mobile Number</p>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium flex-1">03069128510</p>
                    <button
                      onClick={() => copyToClipboard('03069128510', 'mobile')}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
                      title="Copy mobile number"
                    >
                      {copiedMobile ? (
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#818CF8]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              {copiedMobile && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[#10B981] text-xs mt-2"
                >
                  Copied to clipboard!
                </motion.p>
              )}

              <div className="pt-4 border-t border-white/10">
                <div>
                  <p className="text-[#64748B] text-xs uppercase tracking-wider mb-1">Payoneer Email</p>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium flex-1">Daudkhan4002@gmail.com</p>
                    <button
                      onClick={() => copyToClipboard('Daudkhan4002@gmail.com', 'email')}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
                      title="Copy email"
                    >
                      {copiedEmail ? (
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#818CF8]" />
                      )}
                    </button>
                  </div>
                </div>
                {copiedEmail && (
                  <motion.p 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[#10B981] text-xs mt-2"
                  >
                    Copied to clipboard!
                  </motion.p>
                )}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-gradient-to-r from-[#6366F1]/5 to-[#8B5CF6]/5 border border-[#6366F1]/20 rounded-xl p-3 mb-6">
              <p className="text-[#94A3B8] text-xs text-center leading-relaxed">
                Send payment using Easypaisa, JazzCash, or Payoneer. After payment, enter your transaction ID below and submit for verification.
              </p>
            </div>

            {/* Transaction ID Input */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <input
                type="text"
                placeholder="WhatsApp Number"
                className="premium-input flex-1"
              />
              <input
                type="text"
                placeholder="Transaction ID"
                className="premium-input flex-1"
              />
            </div>

            <button
              onClick={handlePayment}
              className="w-full py-3.5 rounded-xl font-semibold bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white hover:shadow-lg hover:shadow-indigo-500/30 transition-all transform hover:scale-[1.02]"
            >
              Verify Payment
            </button>

            {/* Success Modal */}
            <AnimatePresence>
              {showSuccess && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[65] flex items-start justify-center pt-20 px-4 pb-4 overflow-y-auto"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="relative bg-[#0D0D14] border border-white/10 rounded-2xl p-8 max-w-lg w-full shadow-2xl max-h-[calc(100vh-8rem)] overflow-y-auto"
                    style={{
                      boxShadow: '0 0 40px rgba(99, 102, 241, 0.25), 0 20px 60px rgba(0, 0, 0, 0.5)',
                    }}
                  >
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-[#10B981] to-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/25">
                        <Check className="w-8 h-8 text-white" strokeWidth={3} />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3">Payment Request Submitted Successfully</h3>
                      <p className="text-[#94A3B8] text-sm leading-relaxed mb-6">
                        Thank you for submitting your payment details. Our team will review and verify your transaction shortly. Once verified, your account activation details and subscription update will be shared via your registered email address or mobile number.
                      </p>
                      <button
                        onClick={handleSuccessClose}
                        className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white hover:shadow-lg transition-all"
                      >
                        OK, Got It
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}