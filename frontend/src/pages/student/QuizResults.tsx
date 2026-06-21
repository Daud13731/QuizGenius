import { useState, useEffect } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { RotateCcw, Home, CheckCircle, XCircle, BookOpen, Lightbulb, Target } from 'lucide-react'
import { motion } from 'framer-motion'
import { api } from '../../utils/api'

export default function QuizResults() {
  const { id } = useParams()
  const location = useLocation()
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const attemptId = new URLSearchParams(location.search).get('attempt_id')

  useEffect(() => {
    const fetchResults = async () => {
      if (!attemptId) {
        setLoading(false)
        return
      }
      try {
        const response = await api.get(`/student/results/${attemptId}`)
        setResults(response.data)
      } catch (error) {
        console.error('Failed to fetch results', error)
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [attemptId])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full"
        ></motion.div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400 text-lg">No results found.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="bg-slate-800/60 backdrop-blur-sm rounded-3xl p-8 shadow-2xl mb-8 relative overflow-hidden border border-slate-700/50"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold text-white mb-6 text-center">
              Quiz Complete!
            </h1>

            <div className="flex flex-col items-center">
              <div className="relative w-48 h-48 mb-6">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={results.percentage >= 70 ? '#10B981' : '#EF4444'}
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - results.percentage / 100)}`}
                    strokeLinecap="round"
                    initial={{ strokeDashoffset: 2 * Math.PI * 45 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 45 * (1 - results.percentage / 100) }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-white">
                      {results.percentage}%
                    </div>
                    <div className="text-slate-400 mt-1">Score</div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <span className={`inline-flex px-6 py-2 rounded-full font-bold text-sm ${
                  results.percentage >= 70
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}>
                  {results.percentage >= 70 ? 'PASSED' : 'NEEDS IMPROVEMENT'}
                </span>
              </div>

              <p className="text-slate-300 text-lg">
                You scored {results.score} out of {results.max_score} points
              </p>
            </div>
          </div>
        </motion.div>

        {/* Question Review */}
        <div className="bg-slate-800/60 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-2xl mb-8 border border-slate-700/50">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            Question Review
          </h2>

          <div className="space-y-6">
            {results.questions.map((q: any, idx: number) => (
              <motion.div
                key={q.question_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`rounded-2xl p-6 border-2 ${
                  q.is_correct
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                {/* Question Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      q.is_correct
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {q.is_correct ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <XCircle className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <span className="font-bold text-white text-lg">Question {idx + 1}</span>
                      <span className={`ml-3 text-sm font-bold px-2.5 py-1 rounded-lg ${
                        q.is_correct
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {q.points_earned}/{q.total_points} pts
                      </span>
                    </div>
                  </div>
                </div>

                {/* Question Text */}
                <p className="text-slate-200 text-lg mb-6 leading-relaxed font-medium">{q.text}</p>

                {/* MCQ or True/False Questions */}
                {(q.question_type === 'mcq' || q.question_type === 'true_false') && q.options && q.options.length > 0 && (
                  <div className="space-y-3 mb-4">
                    {q.options.map((option: string, optIdx: number) => {
                      const optionLetter = String.fromCharCode(65 + optIdx)
                      const isStudentAnswer = q.student_answer === optionLetter
                      const isCorrectAnswer = q.correct_answer === optionLetter
                      const isWrong = !q.is_correct

                      let buttonClass = "bg-slate-700/30 border-slate-600 hover:border-slate-500 text-slate-300"
                      let icon = null

                      if (isStudentAnswer && isCorrectAnswer) {
                        buttonClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                        icon = <CheckCircle className="w-5 h-5 text-emerald-400" />
                      } else if (isStudentAnswer && isWrong) {
                        buttonClass = "bg-red-500/20 border-red-500/50 text-red-300"
                        icon = <XCircle className="w-5 h-5 text-red-400" />
                      } else if (isCorrectAnswer && isWrong) {
                        buttonClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                        icon = <CheckCircle className="w-5 h-5 text-emerald-400" />
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${buttonClass}`}
                        >
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                            isStudentAnswer && isWrong
                              ? 'bg-red-500/30 text-red-200'
                              : isCorrectAnswer && isWrong
                                ? 'bg-emerald-500/30 text-emerald-200'
                                : 'bg-slate-600/50 text-slate-300'
                          }`}>
                            {optionLetter}
                          </div>
                          <span className="flex-1 text-[15px] leading-relaxed">{option}</span>
                          {icon}
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Short Answer or Long Answer Questions */}
                {(q.question_type === 'short_answer' || q.question_type === 'long_answer') && (
                  <div className="space-y-4 mb-4">
                    {/* Student Answer */}
                    <div className="p-5 rounded-xl bg-slate-700/30 border-2 border-slate-600">
                      <p className="text-sm font-bold text-slate-400 mb-2 flex items-center gap-2">
                        Your Answer
                      </p>
                      <p className="text-slate-200 text-[15px] leading-relaxed whitespace-pre-wrap">
                        {q.student_answer || 'No answer provided'}
                      </p>
                    </div>

                    {/* Ideal Answer */}
                    {q.correct_answer && (
                      <div className="p-5 rounded-xl bg-emerald-500/10 border-2 border-emerald-500/30">
                        <p className="text-sm font-bold text-emerald-400 mb-2 flex items-center gap-2">
                          <Target className="w-4 h-4" />
                          Suggested Answer
                        </p>
                        <p className="text-emerald-200 text-[15px] leading-relaxed whitespace-pre-wrap">
                          {q.correct_answer}
                        </p>
                      </div>
                    )}

                    {/* Feedback */}
                    {q.feedback && (
                      <div className="p-5 rounded-xl bg-amber-500/10 border-2 border-amber-500/30">
                        <p className="text-sm font-bold text-amber-400 mb-2 flex items-center gap-2">
                          <Lightbulb className="w-4 h-4" />
                          How to Improve
                        </p>
                        <p className="text-amber-200 text-[15px] leading-relaxed">{q.feedback}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Explanation for MCQ (if available) */}
                {q.explanation && (q.question_type === 'mcq' || q.question_type === 'true_false') && (
                  <div className="mt-4 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                    <p className="text-sm font-bold text-indigo-400 mb-1">Explanation</p>
                    <p className="text-indigo-300 text-sm">{q.explanation}</p>
                  </div>
                )}

                {/* Step-Based Questions */}
                {q.question_type === 'step_based' && q.steps && (
                  <div className="mt-4 space-y-3">
                    <p className="text-sm font-bold text-[#A78BFA] mb-3">Step-by-Step Solution</p>
                    {q.steps.map((step: any, stepIdx: number) => {
                      const studentStepAnswer = (() => {
                        try {
                          const parsed = JSON.parse(q.student_answer || '[]')
                          return parsed[stepIdx] || null
                        } catch {
                          return null
                        }
                      })()
                      const isCorrect = studentStepAnswer === step.correct_option
                      
                      return (
                        <div
                          key={stepIdx}
                          className={`p-4 rounded-xl border-2 ${
                            isCorrect
                              ? 'bg-emerald-500/5 border-emerald-500/20'
                              : 'bg-red-500/5 border-red-500/20'
                          }`}
                        >
                          <div className="flex items-start gap-3 mb-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                              isCorrect
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {isCorrect ? (
                                <CheckCircle className="w-5 h-5" />
                              ) : (
                                <XCircle className="w-5 h-5" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="text-white font-medium text-sm mb-1">
                                Step {step.step_number}: {step.instruction}
                              </p>
                            </div>
                          </div>
                          
                          <div className="space-y-2 ml-11">
                            {step.options.map((opt: string, optIdx: number) => {
                              const optionLetter = String.fromCharCode(65 + optIdx)
                              const isStudentAnswer = studentStepAnswer === opt
                              const isCorrectAnswer = step.correct_option === opt
                              
                              let optionClass = "bg-slate-700/30 border-slate-600 text-slate-300"
                              
                              if (isStudentAnswer && isCorrect) {
                                optionClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                              } else if (isStudentAnswer && !isCorrect) {
                                optionClass = "bg-red-500/20 border-red-500/50 text-red-300"
                              } else if (isCorrectAnswer && !isStudentAnswer) {
                                optionClass = "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                              }
                              
                              return (
                                <div
                                  key={optIdx}
                                  className={`flex items-center gap-3 p-3 rounded-lg border-2 ${optionClass}`}
                                >
                                  <span className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold ${
                                    isStudentAnswer && !isCorrect
                                      ? 'bg-red-500/30 text-red-200'
                                      : isCorrectAnswer && !isStudentAnswer
                                        ? 'bg-emerald-500/30 text-emerald-200'
                                        : 'bg-slate-600/50 text-slate-300'
                                  }`}>
                                    {optionLetter}
                                  </span>
                                  <span className="flex-1 text-sm">{opt}</span>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                    
                    {(() => {
                      try {
                        const steps = q.steps || []
                        const studentAnswers = JSON.parse(q.student_answer || '[]')
                        const correctCount = steps.filter((step: any, idx: number) => 
                          studentAnswers[idx] === step.correct_option
                        ).length
                        return (
                          <div className="mt-3 p-3 rounded-xl bg-[#1A1A24] border border-white/10">
                            <p className="text-sm text-[#94A3B8]">
                              Score: <span className="text-white font-bold">{correctCount}</span> out of <span className="text-white font-bold">{steps.length}</span> steps correct
                            </p>
                          </div>
                        )
                      } catch {
                        return null
                      }
                    })()}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to={`/quiz/${id}`}
            className="flex items-center justify-center px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-600/20"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Retry Quiz
          </Link>
          <Link
            to="/student/dashboard"
            className="flex items-center justify-center px-8 py-4 border-2 border-slate-600 text-slate-300 hover:bg-slate-800 font-semibold rounded-xl transition-all"
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
