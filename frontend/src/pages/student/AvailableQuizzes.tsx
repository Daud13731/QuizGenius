import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Search,
} from 'lucide-react'
import { api } from '../../utils/api'
import DashboardShell from '../../components/dashboard/DashboardShell'
import { DashboardSectionLoading } from '../../components/dashboard/DashboardEmptyState'
import { studentNavItems } from '../../components/student/StudentSidebar'
import { QuizStatusActions } from '../../components/student/QuizStatusActions'
import { useCompletedAttempts } from '../../hooks/useCompletedAttempts'

interface AvailableQuiz {
  id: number
  title: string
  subject?: string
  course_id?: number | null
  course_name?: string | null
  question_count?: number
  created_at?: string
  is_published?: boolean
  time_limit?: number | null
  difficulty?: string | null
}

interface CourseOption {
  id: number
  name: string
}

export default function StudentAvailableQuizzes() {
  const [quizzes, setQuizzes] = useState<AvailableQuiz[]>([])
  const [enrolledCourses, setEnrolledCourses] = useState<CourseOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedCourseId, setSelectedCourseId] = useState<number | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  /**
   * Real completed attempts for the authenticated student, as quiz_id -> attempt
   * id, read from GET /student/results. Shared with Course -> Quizzes so both
   * pages decide "Already Attempted" from the same submitted-attempt data.
   */
  const {
    completedAttempts,
    loading: attemptsLoading,
    unavailable: attemptsUnavailable,
  } = useCompletedAttempts()

  const fetchAvailableQuizzes = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await api.get('/student/quizzes')
      setQuizzes(data.quizzes || [])
    } catch (err: any) {
      console.error('Failed to fetch available quizzes', err)
      setError(err.response?.data?.detail || 'Could not load quizzes.')
    } finally {
      setLoading(false)
    }
  }

  const fetchEnrolledCourses = async () => {
    try {
      const { data } = await api.get('/student/courses')
      const courseList: CourseOption[] = (data.courses || []).map((c: any) => ({
        id: c.id,
        name: c.name,
      }))
      setEnrolledCourses(courseList)
    } catch (err: any) {
      console.error('Failed to fetch courses', err)
    }
  }

  useEffect(() => {
    fetchAvailableQuizzes()
    fetchEnrolledCourses()
  }, [])

  // Build the course filter options from the quizzes actually available,
  // falling back to enrolled courses when no quizzes exist yet.
  const courseOptions: CourseOption[] = useMemo(() => {
    const seen = new Map<number, CourseOption>()
    quizzes.forEach((q) => {
      if (q.course_id && q.course_name && !seen.has(q.course_id)) {
        seen.set(q.course_id, { id: q.course_id, name: q.course_name })
      }
    })
    return Array.from(seen.values())
  }, [quizzes])

  const availableCourses = courseOptions.length > 0 ? courseOptions : enrolledCourses

  const filteredQuizzes = useMemo(() => {
    if (error) return []
    return quizzes.filter((quiz) => {
      const matchesCourse =
        selectedCourseId === 'all' || quiz.course_id === selectedCourseId
      const matchesSearch =
        searchQuery.trim() === '' ||
        quiz.title.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCourse && matchesSearch
    })
  }, [quizzes, selectedCourseId, searchQuery, error])

  /**
   * One row per quiz. A quiz the student has already completed stays listed so
   * their course quiz history is still visible, but it offers
   * "Already Attempted" + "View Result" instead of "Start Quiz".
   */
  const renderQuizList = () => (
    <div className="space-y-3">
      {filteredQuizzes.map((quiz, idx) => {
        const difficulty = quiz.difficulty?.toLowerCase()
        const difficultyLabel =
          difficulty === 'easy'
            ? 'Easy'
            : difficulty === 'medium'
              ? 'Medium'
              : difficulty === 'hard'
                ? 'Hard'
                : null

        const DIFFICULTY_STYLES: Record<string, string> = {
          easy: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
          medium: 'bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/30',
          hard: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
        }

        const attemptId = completedAttempts.get(quiz.id)
        const isCompleted = attemptId !== undefined

        return (
          <motion.div
            key={quiz.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className={`rounded-2xl border bg-[#111118] p-4 transition-colors ${
              isCompleted
                ? 'border-[#10B981]/20 hover:border-[#10B981]/40 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                : 'border-[#6366F1]/10 hover:border-[#6366F1]/50 hover:shadow-[0_0_12px_rgba(99,102,245,0.2)]'
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4 min-w-0 flex-1">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-[#6366F1]/20 to-[#8B5CF6]/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-[#818CF8]" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white text-base sm:text-lg truncate">
                      {quiz.title}
                    </h3>
                    {difficultyLabel && (
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          (difficulty && DIFFICULTY_STYLES[difficulty]) ??
                          'border-white/10 bg-white/5 text-[#94A3B8]'
                        }`}
                      >
                        {difficultyLabel}
                      </span>
                    )}
                  </div>
                  {quiz.course_name && (
                    <p className="text-sm text-[#94A3B8] mt-0.5 truncate">
                      {quiz.course_name}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#64748B]">
                    {typeof quiz.question_count === 'number' && (
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        {quiz.question_count} questions
                      </span>
                    )}
                    {typeof quiz.time_limit === 'number' && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {quiz.time_limit} min
                      </span>
                    )}
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1.5 text-[#6EE7B7]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <QuizStatusActions quizId={quiz.id} attemptId={attemptId} />
            </div>
          </motion.div>
        )
      })}
    </div>
  )

  return (
    <DashboardShell items={studentNavItems} roleLabel="Student" fallbackName="Student">
      <div className="max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Available Quizzes
          </h1>
          <p className="text-[#94A3B8] mt-1">
            {loading
              ? 'Loading your quizzes…'
              : error
                ? 'Load failed'
                : `${filteredQuizzes.length} quiz${filteredQuizzes.length === 1 ? '' : 'zes'} from ${availableCourses.length} course${availableCourses.length === 1 ? '' : 'es'} you joined${
                    !attemptsLoading && !attemptsUnavailable && filteredQuizzes.length > 0
                      ? ` · ${filteredQuizzes.filter((quiz) => completedAttempts.has(quiz.id)).length} completed by you`
                      : ''
                  }`}
          </p>
        </motion.div>

        {/* Controls: course filter + search */}
        {!loading && !error && availableCourses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] p-4 mb-6"
          >
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-xs text-[#64748B] mb-1.5">
                  Course
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) =>
                    setSelectedCourseId(
                      e.target.value === 'all' ? 'all' : Number(e.target.value),
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111118] border border-white/10 text-sm text-white focus:outline-none focus:border-[#6366F1]/50 appearance-none"
                >
                  <option value="all" className="bg-[#0D0D14]">
                    All Courses
                  </option>
                  {availableCourses.map((course) => (
                    <option
                      key={course.id}
                      value={course.id}
                      className="bg-[#0D0D14]"
                    >
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label className="block text-xs text-[#64748B] mb-1.5">
                  Search
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search quizzes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3.5 py-2.5 pl-10 rounded-xl bg-[#111118] border border-white/10 text-sm text-white placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]/50"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Content area */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {loading ? (
            <DashboardSectionLoading label="Loading quizzes…" />
          ) : error ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-12 text-center">
              <p className="text-sm text-red-300">{error}</p>
              <button
                type="button"
                onClick={fetchAvailableQuizzes}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] px-6 py-12 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              {availableCourses.length === 0 ? (
                <>
                  <p className="mt-4 text-white font-medium">
                    Join a course to access quizzes.
                  </p>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    When you join a course, its quizzes will appear here.
                  </p>
                  <Link
                    to="/student/courses"
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 transition-all"
                  >
                    <BookOpen className="w-4 h-4" />
                    Go to My Courses
                  </Link>
                </>
              ) : (
                <>
                  <p className="mt-4 text-white font-medium">
                    No quizzes available yet.
                  </p>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    {searchQuery
                      ? 'No quizzes match your search.'
                      : 'Your teacher has not published any quizzes to your courses yet.'}
                  </p>
                </>
              )}
            </div>
          ) : attemptsLoading ? (
            /* Wait for the attempt history before showing any start button, so a
               quiz the student already finished is never briefly startable. */
            <DashboardSectionLoading label="Loading quizzes…" />
          ) : attemptsUnavailable ? (
            /* Honest about missing data: quizzes stay startable rather than being
               blocked on attempt history that could not be read. */
            <div className="space-y-3">
              <p className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-[#64748B]">
                Your attempt history could not be loaded, so these quizzes still show
                their start button. Reload the page to see which ones you have already
                completed.
              </p>
              {renderQuizList()}
            </div>
          ) : (
            renderQuizList()
          )}
        </motion.div>
      </div>
    </DashboardShell>
  )
}
