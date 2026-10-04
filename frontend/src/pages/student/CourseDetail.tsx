import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Copy,
  FileText,
  Users,
} from 'lucide-react'
import { api } from '../../utils/api'
import DashboardShell from '../../components/dashboard/DashboardShell'
import { DashboardSectionLoading } from '../../components/dashboard/DashboardEmptyState'
import { studentNavItems } from '../../components/student/StudentSidebar'
import { QuizStatusActions } from '../../components/student/QuizStatusActions'
import { useCompletedAttempts } from '../../hooks/useCompletedAttempts'
import toast from 'react-hot-toast'

interface Course {
  id: number
  name: string
  description: string | null
  short_name: string | null
  course_code: string
  teacher_id: number
  teacher_name: string | null
  created_at: string
  quiz_count: number
  student_count: number
}

interface CourseQuiz {
  id: number
  title: string
  subject: string | null
  course_id: number | null
  question_count: number
  created_at: string
  is_published: boolean
  time_limit?: number | null
  difficulty?: string | null
}

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'quizzes', label: 'Quizzes' },
] as const

type TabId = (typeof tabs)[number]['id']

export default function StudentCourseDetail() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [course, setCourse] = useState<Course | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [courseError, setCourseError] = useState('')
  const [copied, setCopied] = useState(false)

  const [quizzes, setQuizzes] = useState<CourseQuiz[]>([])
  const [quizzesLoading, setQuizzesLoading] = useState(true)
  const [quizzesError, setQuizzesError] = useState('')

  /**
   * Real completed attempts for the authenticated student, as
   * quiz_id -> attempt id. Read from GET /student/results on every load, so it
   * is correct after a refresh, a new device or a fresh login - nothing is kept
   * in localStorage and no student id is ever sent by the client. Shared with
   * Available Quizzes so both pages agree on the same quiz.
   */
  const {
    completedAttempts,
    loading: attemptsLoading,
    unavailable: attemptsUnavailable,
  } = useCompletedAttempts(activeTab === 'quizzes')

  const numericCourseId = Number(courseId)

  const loadCourse = useCallback(async () => {
    if (!Number.isFinite(numericCourseId)) return
    setCourseLoading(true)
    setCourseError('')
    try {
      const response = await api.get(`/student/courses/${numericCourseId}`)
      setCourse(response.data)
    } catch (error: any) {
      setCourse(null)
      if (error.response?.status === 404) {
        setCourseError('Course not found. You may not be enrolled in this course.')
      } else if (error.response?.status === 401) {
        setCourseError('Your session expired. Please sign in again.')
      } else {
        setCourseError('Could not load this course. Please try again.')
      }
    } finally {
      setCourseLoading(false)
    }
  }, [numericCourseId])

  const loadQuizzes = useCallback(async () => {
    if (!Number.isFinite(numericCourseId)) return
    setQuizzesLoading(true)
    setQuizzesError('')
    try {
      const response = await api.get(`/student/courses/${numericCourseId}/quizzes`)
      setQuizzes(response.data.quizzes || [])
    } catch (error: any) {
      setQuizzes([])
      if (error.response?.status === 404) {
        setQuizzesError('Course not found. You may not be enrolled in this course.')
      } else {
        setQuizzesError('Could not load the course quizzes. Please try again.')
      }
    } finally {
      setQuizzesLoading(false)
    }
  }, [numericCourseId])

  useEffect(() => {
    loadCourse()
  }, [loadCourse])

  /**
   * Load the course quizzes. The student's completed attempts are loaded by
   * useCompletedAttempts above, gated on the same tab.
   */
  useEffect(() => {
    if (activeTab !== 'quizzes') return
    loadQuizzes()
  }, [activeTab, loadQuizzes])

  const copyCourseCode = async () => {
    if (!course) return
    try {
      await navigator.clipboard.writeText(course.course_code)
      setCopied(true)
      toast.success(`Copied ${course.course_code}`)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy the course code')
    }
  }

  const detailRow = (label: string, value: string) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 py-3 border-b border-white/5 last:border-0">
      <span className="text-sm text-[#64748B]">{label}</span>
      <span className="text-sm font-semibold text-white text-left sm:text-right break-words">
        {value}
      </span>
    </div>
  )

  // Quizzes this student has already finished, counted for the tab summary.
  const completedCount = quizzes.filter((quiz) => completedAttempts.has(quiz.id)).length

  return (
    <DashboardShell items={studentNavItems} roleLabel="Student" fallbackName="Student">
      <div className="max-w-5xl">
        <button
          type="button"
          onClick={() => navigate('/student/courses')}
          className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-white transition-colors mb-5"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to My Courses
        </button>

        {courseLoading ? (
          <div className="flex items-center justify-center py-24">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full"
            />
          </div>
        ) : courseError ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-12 text-center">
            <p className="text-white font-medium">{courseError}</p>
            <Link
              to="/student/courses"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
            >
              Back to My Courses
            </Link>
          </div>
        ) : course ? (
          <>
            {/* Course header */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] p-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl font-bold text-white">{course.name}</h1>
                      {course.short_name && (
                        <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-xs font-semibold text-[#94A3B8]">
                          {course.short_name}
                        </span>
                      )}
                    </div>
                    {course.description && (
                      <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed max-w-2xl">
                        {course.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-start lg:items-end gap-2.5">
                  <span className="text-xs text-[#64748B]">Course Code</span>
                  <button
                    type="button"
                    onClick={copyCourseCode}
                    title="Copy course code"
                    className="inline-flex items-center gap-2 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-3.5 py-2 text-sm font-semibold text-[#A5B4FC] hover:bg-[#6366F1]/20 transition-colors duration-200"
                  >
                    {copied ? <Copy className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {course.course_code}
                  </button>
                  <p className="text-xs text-[#64748B]">Your course code</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-[#64748B]">
                {course.teacher_name && (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>Teacher: {course.teacher_name}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Quizzes: {course.quiz_count}
                </span>
                <span>Created: {course.created_at}</span>
              </div>
            </motion.div>

            {/* Tabs */}
            <div className="mt-6 flex items-center gap-1 border-b border-white/10 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-[#6366F1] text-white'
                      : 'border-transparent text-[#64748B] hover:text-[#94A3B8]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-6">
              {activeTab === 'overview' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] px-6 py-5"
                >
                  <h2 className="text-lg font-bold text-white">Course details</h2>
                  <div className="mt-3">
                    {detailRow('Course Name', course.name)}
                    {detailRow('Short Name', course.short_name || '—')}
                    {detailRow('Course Code', course.course_code)}
                    {detailRow('Created', course.created_at || '—')}
                    {detailRow('Teacher', course.teacher_name || '—')}
                  </div>
                  <div className="mt-5">
                    <p className="text-sm text-[#64748B]">Description</p>
                    <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">
                      {course.description || 'No description added yet.'}
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === 'quizzes' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="mb-5">
                    <h2 className="text-lg font-bold text-white">Quizzes</h2>
                    <p className="text-sm text-[#94A3B8] mt-1">
                      Published quizzes in this course
                      {!quizzesLoading && quizzes.length > 0 && (
                        <> · {completedCount} of {quizzes.length} completed by you</>
                      )}
                      .
                    </p>
                  </div>

                  {/* Honest about missing data: quizzes stay startable rather than
                      being blocked on attempt history that could not be read. */}
                  {attemptsUnavailable && !quizzesLoading && (
                    <p className="mb-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-[#64748B]">
                      Your attempt history could not be loaded, so these quizzes still
                      show their start button. Reload the page to see which ones you have
                      already completed.
                    </p>
                  )}

                  {quizzesLoading || attemptsLoading ? (
                    <DashboardSectionLoading label="Loading quizzes…" />
                  ) : quizzesError ? (
                    <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-10 text-center">
                      <p className="text-sm text-red-300">{quizzesError}</p>
                    </div>
                  ) : quizzes.length === 0 ? (
                    <div className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] px-6 py-12 text-center">
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <p className="mt-4 text-white font-medium">
                        No quizzes available for this course yet.
                      </p>
                      <p className="mt-1 text-sm text-[#94A3B8]">
                        Your teacher will publish quizzes here when they are ready.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {quizzes.map((quiz) => (
                        <motion.div
                          key={quiz.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`rounded-2xl border p-4 transition-colors group ${
                            completedAttempts.has(quiz.id)
                              ? 'border-[#10B981]/20 bg-[#111118] hover:border-[#10B981]/40 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                              : 'border-[#6366F1]/10 bg-[#111118] hover:border-[#6366F1]/50 hover:shadow-[0_0_12px_rgba(99,102,245,0.2)]'
                          }`}
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-4 min-w-0 flex-1">
                              <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-[#6366F1]/20 to-[#8B5CF6]/10 flex items-center justify-center">
                                <FileText className="w-6 h-6 text-[#818CF8]" />
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-semibold text-white text-base sm:text-lg truncate">
                                  {quiz.title}
                                </h3>
                                {quiz.subject && (
                                  <p className="text-sm text-[#94A3B8] mt-0.5 truncate">
                                    {quiz.subject}
                                  </p>
                                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#64748B]">
                                 <span className="inline-flex items-center gap-1.5">
                                   <FileText className="w-3.5 h-3.5" />
                                   {quiz.question_count} question
                                   {quiz.question_count === 1 ? '' : 's'}
                                 </span>
                                 {quiz.time_limit && (
                                   <span className="inline-flex items-center gap-1.5">
                                     <Clock className="w-3.5 h-3.5" />
                                     {quiz.time_limit} min
                                   </span>
                                 )}
                                 {quiz.difficulty && (
                                   <span className="inline-flex items-center gap-1.5">
                                     <span className={`rounded-full border px-1.5 py-0.5 text-[8px] font-semibold uppercase ${
                                       quiz.difficulty.toLowerCase() === 'easy' ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30' :
                                       quiz.difficulty.toLowerCase() === 'hard' ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30' :
                                       'bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/30'
                                     }`}>
                                       {quiz.difficulty}
                                     </span>
                                   </span>
                                 )}
<span className="inline-flex items-center gap-1.5">
                                    <Award className="w-3.5 h-3.5" />
                                    Published
                                  </span>
                                  {completedAttempts.has(quiz.id) && (
                                    <span className="inline-flex items-center gap-1.5 text-[#6EE7B7]">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Completed
                                    </span>
                                  )}
                               </div>
                              </div>
                            </div>

                            {/* A completed quiz stays listed for reference, but its attempt cannot be
                                restarted: no start link, no start request. */}
                            <QuizStatusActions
                              quizId={quiz.id}
                              attemptId={completedAttempts.get(quiz.id)}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </DashboardShell>
  )
}
