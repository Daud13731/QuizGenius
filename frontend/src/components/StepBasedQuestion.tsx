import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle } from 'lucide-react'

interface Step {
  step_number: number
  instruction: string
  options: string[]
  correct_option: string
}

interface StepBasedQuestionProps {
  question: {
    id: number
    text: string
    steps: Step[]
    points: number
  }
  onComplete: (answers: string[]) => void
}

export default function StepBasedQuestion({ question, onComplete }: StepBasedQuestionProps) {
  console.log('StepBasedQuestion received:', question)

  const [currentStep, setCurrentStep] = useState(0)
  const [selectedOptions, setSelectedOptions] = useState<(string | null)[]>(
    question.steps?.length ? new Array(question.steps.length).fill(null) : []
  )
  const [feedback, setFeedback] = useState<{ correct: boolean; show: boolean }>({
    correct: false,
    show: false,
  })
  const [isDragging, setIsDragging] = useState(false)
  const [draggedOption, setDraggedOption] = useState<string | null>(null)

  const totalSteps = question.steps?.length || 0
  const currentStepData = question.steps?.[currentStep]

  if (!question.steps || question.steps.length === 0) {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
        Error: This question has no steps data. Please contact your teacher.
      </div>
    )
  }

  if (!currentStepData) {
    console.error('Step data missing at index', currentStep, 'steps:', question.steps)
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
        Error loading this step. Please refresh and try again.
      </div>
    )
  }

  const isLastStep = currentStep === totalSteps - 1

  const handleDragStart = (option: string) => {
    setDraggedOption(option)
    setIsDragging(true)
  }

  const handleDragEnd = () => {
    setIsDragging(false)
    setDraggedOption(null)
  }

  const handleDrop = () => {
    if (!draggedOption || feedback.show) return

    const isCorrect = draggedOption === currentStepData.correct_option
    const newSelected = [...selectedOptions]
    newSelected[currentStep] = draggedOption
    setSelectedOptions(newSelected)

    setFeedback({ correct: isCorrect, show: true })

    setTimeout(() => {
    if (isLastStep) {
      onComplete(newSelected.filter((opt): opt is string => opt !== null))
      } else {
        setCurrentStep((prev) => prev + 1)
        setFeedback({ correct: false, show: false })
      }
    }, 1200)
  }

  const handleOptionClick = (option: string) => {
    if (feedback.show) return

    const isCorrect = option === currentStepData.correct_option
    const newSelected = [...selectedOptions]
    newSelected[currentStep] = option
    setSelectedOptions(newSelected)

    setFeedback({ correct: isCorrect, show: true })

    setTimeout(() => {
    if (isLastStep) {
      onComplete(newSelected.filter((opt): opt is string => opt !== null))
      } else {
        setCurrentStep((prev) => prev + 1)
        setFeedback({ correct: false, show: false })
      }
    }, 1200)
  }

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="flex items-center justify-center gap-2">
        {Array.from({ length: totalSteps }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                idx <= currentStep
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white'
                  : 'bg-[#1A1A24] text-[#64748B]'
              }`}
            >
              {idx < currentStep || (idx === currentStep && feedback.show) ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                idx + 1
              )}
            </div>
            {idx < totalSteps - 1 && (
              <div
                className={`h-0.5 w-8 rounded ${
                  idx < currentStep ? 'bg-[#6366F1]' : 'bg-[#1A1A24]'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Question Text */}
      <div className="text-center">
        <p className="text-white/50 text-sm mb-2">Step {currentStep + 1} of {totalSteps}</p>
        <h3 className="text-xl font-bold text-white leading-relaxed break-words">
          {question.text}
        </h3>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.98 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="space-y-4"
        >
          {/* Step Instruction */}
          <div className="p-4 rounded-xl bg-[#111118] border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white text-sm font-bold">
                {currentStep + 1}
              </div>
              <p className="text-white font-medium break-words">{currentStepData.instruction}</p>
            </div>
          </div>

          {/* Draggable Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentStepData.options.map((option, idx) => {
              const optionLetter = String.fromCharCode(65 + idx)
              const isSelected = selectedOptions[currentStep] === option
              const isCorrect = option === currentStepData.correct_option

              return (
                <motion.div
                  key={idx}
                  draggable
                  onDragStart={() => handleDragStart(option)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleOptionClick(option)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all ${
                    feedback.show && isSelected
                      ? isCorrect
                        ? 'border-[#10B981] bg-[#10B981]/10'
                        : 'border-[#EF4444] bg-[#EF4444]/10'
                      : 'border-[#6366F1]/30 bg-[#111118] hover:border-[#6366F1]/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        feedback.show && isSelected
                          ? isCorrect
                            ? 'bg-[#10B981] text-white'
                            : 'bg-[#EF4444] text-white'
                          : 'bg-[#6366F1]/20 text-[#818CF8]'
                      }`}
                    >
                      {optionLetter}
                    </div>
                    <span className="text-white text-sm leading-relaxed flex-1 min-w-0 break-words">
                      {option}
                    </span>
                    {feedback.show && isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex-shrink-0"
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#EF4444]" />
                        )}
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`p-6 rounded-xl border-2 border-dashed transition-all ${
              isDragging
                ? 'border-[#6366F1] bg-[#6366F1]/10'
                : 'border-white/20 bg-white/5'
            }`}
          >
            <div className="text-center">
              {feedback.show && selectedOptions[currentStep] ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={`flex items-center justify-center gap-2 ${
                    feedback.correct ? 'text-[#10B981]' : 'text-[#EF4444]'
                  }`}
                >
                  {feedback.correct ? (
                    <>
                      <CheckCircle2 className="w-6 h-6" />
                      <span className="font-semibold">Correct!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-6 h-6" />
                      <span className="font-semibold">Incorrect</span>
                    </>
                  )}
                </motion.div>
              ) : (
                <p className="text-[#64748B] text-sm">
                  Drag your answer here, or click an option above
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
