import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Upload,
  Sparkles,
  FileText,
  CheckSquare,
  FileText as FileTextIcon,
  X,
  Eye,
  EyeOff,
  Download,
  Image as ImageIcon,
  BookOpen,
  Calculator,
  Lock,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { getApiUrl } from '../../utils/api'
import { useAuth } from '../../contexts/AuthContext'

interface QuizGeneratorProps {
  /** When set, the generated quiz is saved inside this course. */
  courseId?: number
  /** Pre-fills the subject field with the course name. */
  courseName?: string
  /** Called after a quiz has been generated and saved. */
  onQuizCreated?: (quizId: number) => void
}

type NormalizedQuestionType = 'mcq' | 'true_false' | 'short' | 'long' | 'step_based'

/** One step of a step-based question, exactly as stored by the backend. */
interface GeneratedStep {
  step_number?: number
  instruction?: string
  options?: string[]
  correct_option?: string
}

/** Question payload as it comes back from the API (raw AI keys still tolerated). */
interface RawQuestion {
  id?: number
  text?: string
  question?: string
  question_type?: string
  type?: string
  options?: string[]
  correct_answer?: string
  explanation?: string
  model_answer?: string
  difficulty?: string
  steps?: GeneratedStep[]
  points?: number
}

/** Question prepared for the teacher-only review card. */
interface ReviewQuestion {
  id?: number
  text: string
  type: NormalizedQuestionType
  options: string[]
  correctAnswer: string
  explanation: string
  modelAnswer: string
  difficulty: string
  steps: GeneratedStep[]
  points?: number
}

const TYPE_LABELS: Record<NormalizedQuestionType, string> = {
  mcq: 'MCQ',
  true_false: 'True / False',
  short: 'Short Answer',
  long: 'Long Answer',
  step_based: 'Step-Based',
}

/**
 * The API persists question types as `mcq | true_false | short_answer | long_answer | step_based`,
 * while the AI payload uses `mcq | true_false | short | long | step_based`. Fold both into one key.
 */
const normalizeType = (value?: string): NormalizedQuestionType => {
  switch ((value || '').trim().toLowerCase()) {
    case 'true_false':
      return 'true_false'
    case 'short':
    case 'short_answer':
      return 'short'
    case 'long':
    case 'long_answer':
      return 'long'
    case 'step_based':
      return 'step_based'
    default:
      return 'mcq'
  }
}

/** AI options already arrive prefixed with "A. ", so drop it to avoid a doubled letter. */
const stripOptionPrefix = (option: string) =>
  option.replace(/^\s*[A-Da-d][.)]\s*/, '')

/** Accepts a letter ("A"), an index ("0"), or the full option text as the stored key. */
const isCorrectOption = (option: string, optionIndex: number, correctAnswer?: string) => {
  const target = (correctAnswer || '').trim().toLowerCase()
  if (!target) return false
  if (target === String.fromCharCode(65 + optionIndex).toLowerCase()) return true
  if (target === String(optionIndex)) return true
  const bareTarget = target.replace(/^\s*[a-d][.)]\s*/, '')
  return bareTarget !== '' && bareTarget === (option || '').trim().toLowerCase()
}

/**
 * Short/long answers keep their model answer in `explanation` on the backend, while MCQs keep
 * their rationale there — so each type reads the field that actually holds its answer.
 */
const toReviewQuestion = (raw: RawQuestion): ReviewQuestion => {
  const type = normalizeType(raw.question_type ?? raw.type)
  const isWrittenAnswer = type === 'short' || type === 'long'
  return {
    id: raw.id,
    text: raw.text || raw.question || '',
    type,
    options: (raw.options || []).map(stripOptionPrefix),
    correctAnswer: raw.correct_answer || '',
    explanation: isWrittenAnswer ? '' : (raw.explanation || ''),
    modelAnswer: isWrittenAnswer ? (raw.model_answer || raw.explanation || '') : '',
    difficulty: (raw.difficulty || 'medium').toLowerCase(),
    steps: raw.steps || [],
    points: raw.points,
  }
}

const difficultyClasses = (difficulty: string) =>
  difficulty === 'easy'
    ? 'bg-[#10B981]/20 text-[#10B981]'
    : difficulty === 'medium'
      ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
      : 'bg-[#EF4444]/20 text-[#EF4444]'

const QuestionReviewCard = ({ question, index }: { question: ReviewQuestion; index: number }) => {
  const hasModelAnswer = question.type === 'short' || question.type === 'long'
  const accent = question.type === 'mcq' || question.type === 'true_false'
    ? '#818CF8'
    : question.type === 'short'
      ? '#10B981'
      : question.type === 'long'
        ? '#F59E0B'
        : '#A78BFA'

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card p-4 lg:p-6"
    >
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#6366F1]/20 text-[#818CF8] font-bold flex items-center justify-center text-sm">
          {index + 1}
        </span>
        <span
          className="px-2 py-1 rounded-lg text-xs font-medium bg-white/5"
          style={{ color: accent }}
        >
          {TYPE_LABELS[question.type]}
        </span>
        <span className={`px-2 py-1 rounded-lg text-xs font-medium capitalize ${difficultyClasses(question.difficulty)}`}>
          {question.difficulty}
        </span>
        {question.points !== undefined && question.points !== null && (
          <span className="px-2 py-1 rounded-lg text-xs font-medium bg-white/5 text-[#64748B]">
            {question.points} {question.points === 1 ? 'mark' : 'marks'}
          </span>
        )}
      </div>

      <p className="text-white font-medium text-lg mb-4 leading-relaxed whitespace-pre-wrap">
        {question.text || 'No question text was returned for this item.'}
      </p>

      {(question.type === 'mcq' || question.type === 'true_false') && question.options.length > 0 && (
        <div className="space-y-3 mb-4">
          {question.options.map((opt, optIdx) => {
            const isCorrect = isCorrectOption(opt, optIdx, question.correctAnswer)
            return (
              <div
                key={optIdx}
                className={`p-3 rounded-xl border-2 transition-all ${
                  isCorrect ? 'border-[#10B981] bg-[#10B981]/10' : 'border-white/10 bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    isCorrect ? 'bg-[#10B981] text-white' : 'bg-[#1A1A24] text-[#64748B]'
                  }`}>
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span className={`flex-1 ${isCorrect ? 'text-white font-medium' : 'text-[#94A3B8]'}`}>
                    {opt}
                  </span>
                  {isCorrect && (
                    <span className="flex items-center gap-1 text-[#10B981] text-xs font-semibold flex-shrink-0">
                      <CheckSquare className="w-5 h-5" />
                      Correct answer
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {(question.type === 'mcq' || question.type === 'true_false') && !question.options.length && (
        <p className="text-sm text-[#F59E0B] mb-4">No options were returned for this question.</p>
      )}

      {question.explanation && (
        <div className="p-3 rounded-xl bg-[#6366F1]/10 border border-[#6366F1]/20 mb-4">
          <p className="text-[#818CF8] text-sm font-medium mb-1">Explanation:</p>
          <p className="text-[#94A3B8] text-sm leading-relaxed whitespace-pre-wrap">
            {question.explanation}
          </p>
        </div>
      )}

      {hasModelAnswer && (
        <div className={`p-4 rounded-xl border-2 mb-4 ${
          question.type === 'short'
            ? 'border-[#10B981]/20 bg-[#10B981]/5'
            : 'border-[#F59E0B]/20 bg-[#F59E0B]/5'
        }`}>
          <p className={`text-sm font-medium mb-2 ${question.type === 'short' ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
            <Eye className="w-4 h-4 inline mr-2" />
            {question.type === 'short' ? 'Expected Answer' : 'Model Answer'}
          </p>
          <p className="text-[#94A3B8] text-sm leading-relaxed whitespace-pre-wrap">
            {question.modelAnswer || 'No expected answer was returned for this question.'}
          </p>
        </div>
      )}

      {question.type === 'step_based' && (
        question.steps.length > 0 ? (
          <div className="p-4 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 mb-4">
            <p className="text-[#A78BFA] text-sm font-medium mb-3">Steps &amp; Correct Answers</p>
            <div className="space-y-3">
              {question.steps.map((step, stepIdx) => (
                <div key={stepIdx} className="p-3 rounded-xl bg-[#111118] border border-white/10">
                  <p className="text-white text-sm font-medium mb-2">
                    Step {step.step_number ?? stepIdx + 1}: {step.instruction}
                  </p>
                  <div className="space-y-1.5">
                    {(step.options || []).map((opt, optIdx) => {
                      const isCorrect = isCorrectOption(stripOptionPrefix(opt), optIdx, step.correct_option)
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-2 p-2 rounded-lg text-sm ${
                            isCorrect
                              ? 'bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981]'
                              : 'bg-white/5 border border-white/10 text-[#94A3B8]'
                          }`}
                        >
                          <span>{String.fromCharCode(65 + optIdx)}. {stripOptionPrefix(opt)}</span>
                          {isCorrect && <CheckSquare className="w-4 h-4 flex-shrink-0" />}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#F59E0B] mb-4">No steps were returned for this question.</p>
        )
      )}

      <p className="flex items-center gap-1.5 text-[#64748B] text-xs pt-1">
        <Lock className="w-3 h-3" />
        Teacher review only — answers are not shown to students during an attempt.
      </p>
    </motion.div>
  )
}

export default function QuizGenerator({ courseId, courseName, onQuizCreated }: QuizGeneratorProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [isDragging, setIsDragging] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const [extractedText, setExtractedText] = useState<string>('')
  const [rawQuestions, setRawQuestions] = useState<RawQuestion[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [showRawOutput, setShowRawOutput] = useState(false)
  const [createdQuizId, setCreatedQuizId] = useState<number | null>(null)
  const [isPublished, setIsPublished] = useState(false)
  const [questionFormat, setQuestionFormat] = useState<'theory' | 'math'>('theory')
  /** Set when the backend reports the monthly quiz quota is spent. */
  const [quotaBlock, setQuotaBlock] = useState<{ message: string; usageText: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const defaultFormData = {
    title: '',
    subject: courseName || '',
    description: '',
    // Starting values come from the teacher's saved Quiz Preferences (Settings),
    // falling back to the QuizGenius defaults when nothing is saved.
    numMcq: user?.default_num_mcq ?? 5,
    numShort: user?.default_num_short ?? 3,
    numLong: user?.default_num_long ?? 2,
    numStepProblems: 3,
    stepsPerProblem: 4,
    difficulty: user?.default_difficulty || 'medium',
    timeLimit: user?.default_time_limit ?? 30,
    mcqMarks: 1,
    shortQuestionMarks: 1,
    longQuestionMarks: 1,
    stepQuestionMarks: 1,
  }

  const [formData, setFormData] = useState(defaultFormData)

  // Normalize once so the review cards and the export always read the same fields.
  const generatedQuestions = useMemo(
    () => rawQuestions.map(toReviewQuestion),
    [rawQuestions]
  )

  const difficultyLevels = ['easy', 'medium', 'hard', 'mixed']
  const agentSteps = [
    { name: 'Processing File', icon: <FileText className="w-5 h-5" />, desc: 'Reading content' },
    { name: 'Analyzing Content', icon: <Sparkles className="w-5 h-5" />, desc: 'Identifying key concepts' },
    { name: 'Generating Questions', icon: <CheckSquare className="w-5 h-5" />, desc: 'Creating questions with AI' },
    { name: 'Validating Quality', icon: <Sparkles className="w-5 h-5" />, desc: 'Final review' },
  ]

  const resetForm = () => {
    setUploadedFile(null)
    setFilePreview(null)
    setExtractedText('')
    setRawQuestions([])
    setCreatedQuizId(null)
    setIsPublished(false)
    setQuestionFormat('theory')
    setFormData({ ...defaultFormData })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const getFileType = (file: File): 'pdf' | 'image' | 'unknown' => {
    if (file.type === 'application/pdf') return 'pdf'
    if (file.type === 'image/jpeg' || file.type === 'image/png') return 'image'
    return 'unknown'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFileUpload(file)
  }

  const handleFileUpload = (file: File) => {
    if (!file) return

    const fileType = getFileType(file)
    if (fileType === 'unknown') {
      toast.error('Please upload a PDF, JPEG, or PNG file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size exceeds 10MB limit')
      return
    }

    setUploadedFile(file)
    const titleWithoutExt = file.name.replace(/\.(pdf|jpg|jpeg|png)$/i, '')
    setFormData(prev => ({ ...prev, title: titleWithoutExt }))

    if (fileType === 'image') {
      const reader = new FileReader()
      reader.onload = () => setFilePreview(reader.result as string)
      reader.readAsDataURL(file)
    } else {
      setFilePreview(null)
    }

    toast.success(`"${file.name}" uploaded successfully!`)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const extractContent = async (): Promise<{ success: boolean; fileId?: string }> => {
    if (!uploadedFile) {
      toast.error('Please upload a file first')
      return { success: false }
    }

    try {
      const uploadForm = new FormData()
      uploadForm.append('file', uploadedFile)

      const response = await fetch(getApiUrl('/api/v1/teacher/upload-pdf'), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: uploadForm
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Failed to process file')
      }

      const data = await response.json()
      setExtractedText(data.extracted_text || '')
      return { success: true, fileId: data.file_id }
    } catch (error: any) {
      toast.error(error.message || 'Failed to process file')
      return { success: false }
    }
  }

  const validateMarks = () => {
    const marks = [formData.mcqMarks, formData.shortQuestionMarks, formData.longQuestionMarks, formData.stepQuestionMarks]
    return marks.every(mark => Number.isFinite(mark) && mark > 0)
  }

  const generateQuiz = async (e: React.FormEvent) => {
    e.preventDefault()

    setQuotaBlock(null)

    if (!validateMarks()) {
      toast.error('Marks must be positive numbers')
      return
    }

    if (!uploadedFile) {
      toast.error('Please upload a file first')
      return
    }

    setIsGenerating(true)
    setCurrentStep(0)

    try {
      const extractResult = await extractContent()
      if (!extractResult.success || !extractResult.fileId) {
        toast.error('Failed to process file. Please try again.')
        setIsGenerating(false)
        return
      }

      let step = 0
      const stepInterval = setInterval(() => {
        step++
        setCurrentStep(step)
        if (step >= agentSteps.length) {
          clearInterval(stepInterval)
        }
      }, 1500)

      const response = await fetch(getApiUrl('/api/v1/teacher/generate-quiz'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          title: formData.title,
          subject: formData.subject,
          description: formData.description,
          difficulty: formData.difficulty,
          time_limit: formData.timeLimit,
          file_id: extractResult.fileId,
          question_format: questionFormat,
          // Associates the generated quiz with the course it was created from
          ...(courseId ? { course_id: courseId } : {}),
          num_mcq: formData.numMcq,
          num_short: formData.numShort,
          num_long: formData.numLong,
          num_step_problems: formData.numStepProblems,
          steps_per_problem: formData.stepsPerProblem,
          mcq_marks: formData.mcqMarks,
          short_question_marks: formData.shortQuestionMarks,
          long_question_marks: formData.longQuestionMarks,
          step_question_marks: formData.stepQuestionMarks,
        })
      })

      if (!response.ok) {
        const error = await response.json()

        // The backend refuses new generations once the monthly quota is spent.
        // Show the upgrade prompt inline instead of a generic failure toast.
        if (response.status === 402 && error?.detail?.usage_text) {
          clearInterval(stepInterval)
          setQuotaBlock({
            message: error.detail.message,
            usageText: error.detail.usage_text,
          })
          return
        }

        throw new Error(
          typeof error?.detail === 'string' ? error.detail : 'Failed to generate quiz',
        )
      }

      const data = await response.json()
      setRawQuestions(data.questions || [])
      setCreatedQuizId(data.id)
      setIsPublished(data.is_published || false)
      clearInterval(stepInterval)
      setCurrentStep(agentSteps.length)
      toast.success(`Generated ${data.questions?.length || 0} questions successfully!`)
      if (data.id) {
        onQuizCreated?.(data.id)
      }

    } catch (error: any) {
      toast.error(error.message || 'Failed to generate quiz')
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadQuestions = () => {
    const content = generatedQuestions.map((q, i) => {
      let text = `${i + 1}. [${TYPE_LABELS[q.type]}] ${q.text}\n`
      if (q.type === 'mcq' || q.type === 'true_false') {
        q.options.forEach((opt, idx) => {
          const correct = isCorrectOption(opt, idx, q.correctAnswer) ? '  <-- Correct Answer' : ''
          text += `   ${String.fromCharCode(65 + idx)}. ${opt}${correct}\n`
        })
        if (q.explanation) {
          text += `   Explanation: ${q.explanation}\n`
        }
      } else if (q.type === 'step_based') {
        text += `   Type: Step-Based Problem\n`
        q.steps.forEach((step, idx) => {
          text += `   Step ${step.step_number ?? idx + 1}: ${step.instruction}\n`
          ;(step.options || []).forEach((opt, optIdx) => {
            const bare = stripOptionPrefix(opt)
            const correct = isCorrectOption(bare, optIdx, step.correct_option) ? '  <-- Correct' : ''
            text += `      ${String.fromCharCode(65 + optIdx)}. ${bare}${correct}\n`
          })
        })
      } else {
        text += `   Expected Answer: ${q.modelAnswer}\n`
      }
      text += `   Difficulty: ${q.difficulty}\n\n`
      return text
    }).join('')

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${formData.title}-questions.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const publishQuiz = async () => {
    if (!createdQuizId) return
    setIsGenerating(true)
    try {
      const response = await fetch(getApiUrl(`/api/v1/teacher/quizzes/${createdQuizId}/publish`), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      if (!response.ok) {
        throw new Error('Failed to publish quiz')
      }
      setIsPublished(true)
      toast.success('Quiz published successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to publish')
    } finally {
      setIsGenerating(false)
    }
  }

  const totalQuestions = questionFormat === 'math'
    ? formData.numMcq + formData.numStepProblems
    : formData.numMcq + formData.numShort + formData.numLong

  const totalScore = questionFormat === 'math'
    ? (formData.numMcq * formData.mcqMarks) + (formData.numStepProblems * formData.stepQuestionMarks)
    : (formData.numMcq * formData.mcqMarks) + (formData.numShort * formData.shortQuestionMarks) + (formData.numLong * formData.longQuestionMarks)

  useEffect(() => {
    if (courseName) {
      setFormData(prev => (prev.subject ? prev : { ...prev, subject: courseName }))
    }
  }, [courseName])

  // Apply the teacher's saved Quiz Preferences once the user object has loaded
  // (it arrives from /auth/me after mount).
  const preferencesApplied = useRef(false)
  useEffect(() => {
    if (preferencesApplied.current || !user) return
    preferencesApplied.current = true
    setFormData(prev => ({
      ...prev,
      numMcq: user.default_num_mcq ?? prev.numMcq,
      numShort: user.default_num_short ?? prev.numShort,
      numLong: user.default_num_long ?? prev.numLong,
      difficulty: user.default_difficulty || prev.difficulty,
      timeLimit: user.default_time_limit ?? prev.timeLimit,
    }))
  }, [user])

  return (
    <div>
      {/* File Upload card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4 sm:p-6 lg:p-8 mb-6"
      >
        <h2 className="text-lg sm:text-xl font-bold text-white mb-4 lg:mb-6 flex items-center gap-2">
          <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-[#6366F1]" />
          Upload Source Material
        </h2>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 lg:p-12 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#6366F1] bg-[#6366F1]/10'
              : 'border-white/10 hover:border-[#6366F1]/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={handleFileSelect}
          />

          {!uploadedFile ? (
            <>
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 rounded-2xl bg-[#6366F1]/10 flex items-center justify-center">
                <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-[#64748B]" />
              </div>
              <p className="text-base sm:text-lg font-medium text-white mb-2">
                Drag & drop your file here, or click to browse
              </p>
              <p className="text-sm text-[#64748B] mb-1">Supported: PDF, JPEG, PNG</p>
              <p className="text-sm text-[#64748B]">Maximum file size: 10MB</p>
            </>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#6366F1]/20 flex items-center justify-center flex-shrink-0">
                  {uploadedFile.type === 'application/pdf' ? (
                    <FileTextIcon className="w-7 h-7 sm:w-8 sm:h-8 text-[#6366F1]" />
                  ) : (
                    <ImageIcon className="w-7 h-7 sm:w-8 sm:h-8 text-[#6366F1]" />
                  )}
                </div>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{uploadedFile.name}</p>
                  <p className="text-sm text-[#64748B]">
                    {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB ·{' '}
                    {uploadedFile.type === 'application/pdf'
                      ? 'PDF'
                      : uploadedFile.type === 'image/jpeg'
                        ? 'JPEG'
                        : 'PNG'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setUploadedFile(null)
                    setFilePreview(null)
                    setExtractedText('')
                    setRawQuestions([])
                  }}
                  className="p-2 text-[#64748B] hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {filePreview && (
                <div className="mt-4">
                  <img
                    src={filePreview}
                    alt="Uploaded preview"
                    className="max-h-60 rounded-xl border border-white/10 mx-auto"
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* AI Processing Animation */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 space-y-3"
            >
              <div className="flex items-center space-x-3 p-4 rounded-xl bg-[#6366F1]/10 border border-[#6366F1]/20">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div>
                  <p className="font-semibold text-[#818CF8]">
                    AI is processing your document...
                  </p>
                  <p className="text-sm text-[#94A3B8]">
                    This usually takes a few seconds
                  </p>
                </div>
              </div>

              {agentSteps.map((step, idx) => (
                <div
                  key={idx}
                  className={`flex items-center space-x-4 p-4 rounded-xl transition-all ${
                    idx < currentStep
                      ? 'bg-[#10B981]/10 border border-[#10B981]/20'
                      : idx === currentStep
                        ? 'bg-[#6366F1]/10 border-2 border-[#6366F1]/30'
                        : 'bg-[#111118] border border-white/8'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    idx < currentStep ? 'bg-[#10B981] text-white' :
                    idx === currentStep ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white' : 'bg-[#1A1A24] text-[#64748B]'
                  }`}>
                    {idx < currentStep ? (
                      <CheckSquare className="w-5 h-5" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${
                      idx <= currentStep ? 'text-white' : 'text-[#64748B]'
                    }`}>
                      {step.name}
                    </p>
                    <p className="text-sm text-[#64748B]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {!isGenerating && generatedQuestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#6366F1]" />
              <h3 className="text-lg font-bold text-white">Generated Questions</h3>
              <span className="px-3 py-1 rounded-full bg-[#6366F1]/20 text-[#818CF8] text-sm font-medium">
                {generatedQuestions.length} questions
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={downloadQuestions}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111118] border border-white/10 text-[#94A3B8] hover:text-white hover:border-[#6366F1]/50 transition-all"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={() => setShowRawOutput(!showRawOutput)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111118] border border-white/10 text-[#94A3B8] hover:text-white hover:border-[#6366F1]/50 transition-all"
              >
                {showRawOutput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showRawOutput ? 'Hide Raw' : 'View Raw'}
              </button>
            </div>
          </div>

          {showRawOutput && extractedText && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-4"
            >
              <div className="glass-card p-4 max-h-48 overflow-y-auto">
                <p className="text-sm text-[#94A3B8] mb-2">Extracted Content:</p>
                <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">
                  {extractedText}
                </p>
              </div>
            </motion.div>
          )}

          <div className="flex items-center gap-2 mb-4 px-4 py-3 rounded-xl bg-[#6366F1]/10 border border-[#6366F1]/20">
            <Lock className="w-4 h-4 text-[#818CF8] flex-shrink-0" />
            <p className="text-[#94A3B8] text-xs leading-relaxed">
              Review every question below before publishing. Correct answers are shown here for you only and stay hidden from students during an attempt.
            </p>
          </div>

          <div className="space-y-4">
            {generatedQuestions.map((q, idx) => (
              <QuestionReviewCard key={q.id ?? idx} question={q} index={idx} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex flex-wrap justify-center gap-4"
          >
            {!isPublished ? (
              <button
                onClick={publishQuiz}
                disabled={isGenerating}
                className="btn-premium-primary"
              >
                <Sparkles className="w-5 h-5" />
                Publish Quiz
              </button>
            ) : (
              <div className="px-6 py-3 rounded-xl bg-[#10B981] text-white font-semibold flex items-center">
                Quiz Published
              </div>
            )}
            <button
              onClick={resetForm}
              className="px-6 py-3 rounded-xl bg-[#111118] border border-white/10 text-[#94A3B8] hover:text-white hover:border-[#6366F1]/50 transition-all"
            >
              Create New Quiz
            </button>
          </motion.div>
        </motion.div>
      )}

      {!isGenerating && generatedQuestions.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-4 sm:p-6 lg:p-8"
        >
          <h2 className="text-lg sm:text-xl font-bold text-white mb-4 lg:mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#6366F1]" />
            Question Format
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setQuestionFormat('theory')}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                questionFormat === 'theory'
                  ? 'border-[#6366F1] bg-[#6366F1]/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  questionFormat === 'theory' ? 'bg-[#6366F1]/20' : 'bg-white/10'
                }`}>
                  <BookOpen className={`w-5 h-5 ${questionFormat === 'theory' ? 'text-[#6366F1]' : 'text-[#64748B]'}`} />
                </div>
                <div>
                  <h3 className={`font-semibold mb-1 ${questionFormat === 'theory' ? 'text-white' : 'text-[#94A3B8]'}`}>
                    Theory Questions
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    Standard MCQ, Short & Long answer questions for theory-based subjects
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setQuestionFormat('math')}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                questionFormat === 'math'
                  ? 'border-[#6366F1] bg-[#6366F1]/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  questionFormat === 'math' ? 'bg-[#6366F1]/20' : 'bg-white/10'
                }`}>
                  <Calculator className={`w-5 h-5 ${questionFormat === 'math' ? 'text-[#6366F1]' : 'text-[#64748B]'}`} />
                </div>
                <div>
                  <h3 className={`font-semibold mb-1 ${questionFormat === 'math' ? 'text-white' : 'text-[#94A3B8]'}`}>
                    Math (with Step-by-Step)
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    MCQs plus drag-and-drop step-by-step problems for mathematics
                  </p>
                </div>
              </div>
            </button>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-white mb-4 lg:mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#6366F1]" />
            Quiz Configuration
          </h2>

          <form onSubmit={generateQuiz} className="space-y-4 lg:space-y-6 relative">
            {isGenerating && (
              <div className="absolute inset-0 bg-[#0A0A0F]/80 backdrop-blur-md rounded-2xl flex items-center justify-center z-20">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 relative">
                    <div className="absolute inset-0 rounded-full border-4 border-[#6366F1]/20"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#6366F1] animate-spin"></div>
                    <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-[#8B5CF6] animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
                  </div>
                  <p className="text-white font-semibold text-lg">Generating your quiz with QuizGenius...</p>
                  <p className="text-[#94A3B8] text-sm mt-1">Please wait, this usually takes a few seconds</p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Quiz Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Introduction to Biology"
                  className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g., Biology, Mathematics"
                  className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the quiz"
                  className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Time Limit (minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={formData.timeLimit}
                  onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) || 5 })}
                  className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                />
              </div>
            </div>

            <div className="space-y-4">
              {questionFormat === 'theory' ? (
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                      Number of MCQ Questions: <span className="text-[#6366F1]">{formData.numMcq}</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={formData.numMcq}
                      onChange={(e) => setFormData({ ...formData, numMcq: parseInt(e.target.value) })}
                      className="w-full h-2 bg-[#1A1A24] rounded-lg appearance-none cursor-pointer accent-[#6366F1]"
                    />
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                      Number of Short Questions: <span className="text-[#10B981]">{formData.numShort}</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={formData.numShort}
                      onChange={(e) => setFormData({ ...formData, numShort: parseInt(e.target.value) })}
                      className="w-full h-2 bg-[#1A1A24] rounded-lg appearance-none cursor-pointer accent-[#10B981]"
                    />
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                      Number of Long Questions: <span className="text-[#F59E0B]">{formData.numLong}</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={formData.numLong}
                      onChange={(e) => setFormData({ ...formData, numLong: parseInt(e.target.value) })}
                      className="w-full h-2 bg-[#1A1A24] rounded-lg appearance-none cursor-pointer accent-[#F59E0B]"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                      Number of MCQ Questions: <span className="text-[#6366F1]">{formData.numMcq}</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="15"
                      value={formData.numMcq}
                      onChange={(e) => setFormData({ ...formData, numMcq: parseInt(e.target.value) })}
                      className="w-full h-2 bg-[#1A1A24] rounded-lg appearance-none cursor-pointer accent-[#6366F1]"
                    />
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                      Number of Step-by-Step Problems: <span className="text-[#8B5CF6]">{formData.numStepProblems}</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={formData.numStepProblems}
                      onChange={(e) => setFormData({ ...formData, numStepProblems: parseInt(e.target.value) })}
                      className="w-full h-2 bg-[#1A1A24] rounded-lg appearance-none cursor-pointer accent-[#8B5CF6]"
                    />
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                      Steps per Problem: <span className="text-[#06B6D4]">{formData.stepsPerProblem}</span>
                    </label>
                    <input
                      type="range"
                      min="2"
                      max="6"
                      value={formData.stepsPerProblem}
                      onChange={(e) => setFormData({ ...formData, stepsPerProblem: parseInt(e.target.value) })}
                      className="w-full h-2 bg-[#1A1A24] rounded-lg appearance-none cursor-pointer accent-[#06B6D4]"
                    />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                    MCQ Marks: <span className="text-[#6366F1]">{formData.mcqMarks}</span>
                  </label>
                  <input
                    type="number"
                    value={formData.mcqMarks}
                    onChange={(e) => setFormData({ ...formData, mcqMarks: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                  />
                </div>
                {questionFormat === 'theory' ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                        Short Question Marks: <span className="text-[#10B981]">{formData.shortQuestionMarks}</span>
                      </label>
                      <input
                        type="number"
                        value={formData.shortQuestionMarks}
                        onChange={(e) => setFormData({ ...formData, shortQuestionMarks: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                        Long Question Marks: <span className="text-[#F59E0B]">{formData.longQuestionMarks}</span>
                      </label>
                      <input
                        type="number"
                        value={formData.longQuestionMarks}
                        onChange={(e) => setFormData({ ...formData, longQuestionMarks: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                      Step Problem Marks: <span className="text-[#8B5CF6]">{formData.stepQuestionMarks}</span>
                    </label>
                    <input
                      type="number"
                      value={formData.stepQuestionMarks}
                      onChange={(e) => setFormData({ ...formData, stepQuestionMarks: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none transition-colors text-sm sm:text-base"
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#64748B]">
                  Total Questions: <span className="text-white font-medium">{totalQuestions}</span>
                </span>
                <span className="text-sm text-[#64748B]">
                  Total Quiz Score: <span className="text-white font-medium">{totalScore}</span>
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-3">
                Difficulty Level
              </label>
              <div className="flex flex-wrap gap-2">
                {difficultyLevels.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({ ...formData, difficulty: level })}
                    className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
                      formData.difficulty === level
                        ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-lg shadow-indigo-500/25'
                        : 'bg-[#111118] text-[#94A3B8] border border-white/8 hover:border-[#6366F1]/50'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {quotaBlock && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <p className="text-sm font-semibold text-amber-200">
                  {quotaBlock.message}
                </p>
                <p className="mt-1 text-sm text-amber-300/90">
                  {quotaBlock.usageText}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/teacher/subscription')}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all shadow-lg shadow-indigo-500/25"
                >
                  Upgrade Plan
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="btn-premium-primary w-full justify-center"
            >
              <Sparkles className="w-5 h-5" />
              {quotaBlock ? 'Upgrade Plan to Generate More Quizzes' : 'Generate Quiz with QuizGenius'}
            </button>
          </form>
        </motion.div>
      )}
    </div>
  )
}