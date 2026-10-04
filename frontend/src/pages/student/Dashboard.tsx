import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Award,
  BookOpen,
  Clock,
  FileQuestion,
  Info,
  Play,
  Plus,
  RefreshCw,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../utils/api'
import {
  fetchSubscriptionUsage,
  type SubscriptionUsage,
} from '../../utils/subscription'
import DashboardShell from '../../components/dashboard/DashboardShell'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DashboardUsageCard from '../../components/dashboard/DashboardUsageCard'
import DashboardEmptyState, {
  DashboardSectionLoading,
} from '../../components/dashboard/DashboardEmptyState'
import { studentNavItems } from '../../components/student/StudentSidebar'

/** A published quiz this student has not attempted yet. */
interface AvailableQuiz {
  id: number
  title: string
  subject?: string
  /** Only present for course-based quizzes. */
  course_name?: string
  course?: { name?: string } | null
  questions?: number
  timeLimit?: number
  difficulty?: string
}

/** A completed attempt. */
interface RecentResult {
  id: number
  title: string
  score: number
  max_score: number
  completed_at: string
}

interface StudentMetrics {
  quizzes_available?: number
  quizzes_completed?: number
  /** Real count of courses the student is enrolled in (from GET /student/dashboard). */
  joined_courses?: number
}

const DIFFICULTY_STYLES: Record<string, string> = {
  easy: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
  medium: 'bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/30',
  hard: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
}

/**
 * Pass mark used across QuizGenius (backend/app/routes/teacher.py: PASS_PERCENTAGE).
 * Mirrors the backend so a score never looks failed here and passed for the teacher.
 */
const PASS_PERCENTAGE = 50

/** How many of the API's `recent_results` rows the average is computed over. */
const AVERAGE_SAMPLE_SIZE = 5

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [availableQuizzes, setAvailableQuizzes] = useState<AvailableQuiz[]>([])
  const [recentResults, setRecentResults] = useState<RecentResult[]>([])
  const [metrics, setMetrics] = useState<StudentMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [reloadToken, setReloadToken] = useState(0)
  const [usage, setUsage] = useState<SubscriptionUsage | null>(null)
  const [usageLoading, setUsageLoading] = useState(true)
  const [joinCode, setJoinCode] = useState('')

  const retry = () => setReloadToken((token) => token + 1)

  // A failed load must stay distinguishable from a genuinely empty account,
  // otherwise the empty states below would assert a cause that never happened.
  useEffect(() => {
    let active = true
    setLoading(true)
    setFailed(false)
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/student/dashboard')
        if (!active) return
        setAvailableQuizzes(data.available_quizzes || [])
        setRecentResults(data.recent_results || [])
        setMetrics(data.metrics || null)
      } catch (error) {
        console.error('Failed to fetch dashboard', error)
        if (active) setFailed(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchDashboard()
    return () => {
      active = false
    }
  }, [reloadToken])

  // Real monthly attempt quota. Informational only - a failure here must never
  // hide quizzes, so it is fetched separately and simply left blank on error.
  useEffect(() => {
    let active = true
    fetchSubscriptionUsage()
      .then((data) => {
        if (active) setUsage(data)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setUsageLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Sidebar links point at these sections, so land on them after navigation.
  useEffect(() => {
    if (!location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [location.hash])

  const handleJoinWithCode = async (e: React.FormEvent) => {
    e.preventDefault()
    const code = joinCode.trim().toUpperCase()
    if (!code) return
    try {
      const response = await api.get(`/quiz/join/${code}`)
      navigate(`/quiz/${response.data.id}?code=${code}`)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Invalid quiz code')
    }
  }

  const firstName = user?.full_name?.split(' ')[0] || 'Student'

  // The API only sends the most recent attempts, so the average is labelled for
  // the sample it is actually computed from rather than implying lifetime data.
  const averageScore = useMemo(() => {
    const scored = recentResults.filter((r) => (r.max_score || 0) > 0)
    if (scored.length === 0) return null
    const total = scored.reduce((acc, r) => acc + (r.score / r.max_score) * 100, 0)
    return Math.round(total / scored.length)
  }, [recentResults])

  // A failed load leaves every count at its default, so fall back to an honest
  // placeholder rather than rendering a "0" that reads like real data.
  const stats: Array<{
    label: string
    value: ReactNode
    icon: ReactNode
    iconClassName?: string
    hint?: string
  }> = [
    {
      label: 'Joined Courses',
      value:
        typeof metrics?.joined_courses === 'number' ? metrics.joined_courses : '—',
      icon: <BookOpen className="w-5 h-5" />,
      iconClassName: 'text-[#06B6D4]',
    },
    {
      label: 'Available Quizzes',
      value: failed
        ? '—'
        : metrics?.quizzes_available ?? availableQuizzes.length,
      icon: <Plus className="w-5 h-5" />,
      iconClassName: 'text-[#818CF8]',
    },
    {
      label: 'Completed Quizzes',
      value: failed ? '—' : metrics?.quizzes_completed ?? recentResults.length,
      icon: <Trophy className="w-5 h-5" />,
      iconClassName: 'text-[#10B981]',
    },
    {
      label: `Avg Score (last ${AVERAGE_SAMPLE_SIZE})`,
      value: failed || averageScore === null ? '—' : `${averageScore}%`,
      icon: <TrendingUp className="w-5 h-5" />,
      iconClassName: 'text-[#8B5CF6]',
    },
  ]

  return (
    <DashboardShell items={studentNavItems} roleLabel="Student" fallbackName="Student">
      {/* Dashboard header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl md:text-3xl font-bold text-white">
          Welcome back, {firstName}
        </h1>
        <p className="text-[#94A3B8] mt-1">Ready to continue learning?</p>
      </motion.div>

      {/* Real subscription usage */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mb-6"
      >
        <DashboardUsageCard
          usage={usage}
          loading={usageLoading}
          ctaTo="/student/subscription"
        />
      </motion.div>

      {/* Real stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {stats.map((stat, idx) => (
          <DashboardStatCard
            key={stat.label}
            index={idx}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            iconClassName={stat.iconClassName}
            hint={stat.hint}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Available quizzes */}
        <section id="available-quizzes" className="xl:col-span-2 glass-card p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">Available Quizzes</h2>
              <p className="text-sm text-[#64748B] mt-1">
                {loading
                  ? 'Loading your quizzes…'
                  : failed
                    ? 'Not loaded'
                    : `${availableQuizzes.length} quiz${availableQuizzes.length === 1 ? '' : 'zes'} waiting for you`}
              </p>
            </div>

            {/* Join with a code - existing behaviour, kept compact */}
            <form onSubmit={handleJoinWithCode} className="flex w-full sm:w-auto gap-2">
              <input
                type="text"
                placeholder="Quiz code"
                aria-label="Quiz code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={7}
                className="w-full sm:w-36 px-3.5 py-2 rounded-xl bg-[#111118] border border-white/10 text-sm text-white placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]/50 uppercase tracking-wider"
              />
              <button
                type="submit"
                className="shrink-0 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-sm font-semibold hover:brightness-110 transition-all"
              >
                Join Quiz
              </button>
            </form>
          </div>

          {loading ? (
            <DashboardSectionLoading label="Loading quizzes…" />
          ) : failed ? (
            <DashboardEmptyState
              icon={<RefreshCw className="w-6 h-6 text-[#818CF8]" />}
              title="We couldn't load your quizzes"
              description="Your dashboard request failed. This is not the same as having no quizzes - retry below."
            />
          ) : availableQuizzes.length === 0 ? (
            <DashboardEmptyState
              icon={<FileQuestion className="w-6 h-6 text-[#818CF8]" />}
              title="No quizzes available yet"
              description={
                metrics?.joined_courses === 0
                  ? 'Join a course to access quizzes.'
                  : 'Your teacher has not published any quizzes to your courses yet.'
              }
            />
          ) : (
            <div className="space-y-3">
              {availableQuizzes.map((quiz, idx) => {
                const courseLabel =
                  quiz.course_name || quiz.course?.name || quiz.subject || null
                const difficulty = quiz.difficulty?.toLowerCase()

                return (
                  <motion.div
                    key={quiz.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                     className="rounded-2xl border border-[#6366F1]/10 bg-[#111118] p-4 transition-colors hover:border-[#6366F1]/50 hover:shadow-[0_0_12px_rgba(99,102,245,0.2)]"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-[#6366F1]/20 to-[#8B5CF6]/10 flex items-center justify-center">
                          <FileQuestion className="w-6 h-6 text-[#818CF8]" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-white text-base sm:text-lg truncate">
                              {quiz.title}
                            </h3>
                            {difficulty && (
                              <span
                                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  DIFFICULTY_STYLES[difficulty] ??
                                  'border-white/10 bg-white/5 text-[#94A3B8]'
                                }`}
                              >
                                {difficulty}
                              </span>
                            )}
                          </div>
                          {courseLabel && (
                            <p className="text-sm text-[#94A3B8] mt-0.5 truncate">
                              {courseLabel}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#64748B]">
                            {typeof quiz.questions === 'number' && (
                              <span className="inline-flex items-center gap-1.5">
                                <FileQuestion className="w-3.5 h-3.5" />
                                {quiz.questions} questions
                              </span>
                            )}
                            {typeof quiz.timeLimit === 'number' && (
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                {quiz.timeLimit} min
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <Link
                        to={`/quiz/${quiz.id}`}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 hover:-translate-y-0.5"
                      >
                        <Play className="w-4 h-4" />
                        Start Quiz
                      </Link>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </section>

        {/* Recent results */}
        <section id="recent-results" className="glass-card p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-white">Recent Results</h2>
            <p className="text-sm text-[#64748B] mt-1">
              {loading
                ? 'Loading your attempts…'
                : failed
                  ? 'Could not load your attempts'
                  : `${recentResults.length} completed attempt${recentResults.length === 1 ? '' : 's'}`}
            </p>
          </div>

          {loading ? (
            <DashboardSectionLoading label="Loading results…" />
          ) : failed ? (
            <DashboardEmptyState
              icon={<RefreshCw className="w-6 h-6 text-[#818CF8]" />}
              title="We couldn't load your results"
              description="Your dashboard request failed. Retry below to try again."
            />
          ) : recentResults.length === 0 ? (
            <DashboardEmptyState
              icon={<Trophy className="w-6 h-6 text-[#818CF8]" />}
              title="No results yet"
              description="Finish a quiz and your score will show up here."
            />
          ) : (
            <div className="space-y-3">
              {recentResults.map((result) => {
                const percentage =
                  (result.max_score || 0) > 0
                    ? Math.round((result.score / result.max_score) * 100)
                    : null

                return (
                  <div
                    key={result.id}
                     className="rounded-2xl border border-[#6366F1]/10 bg-[#111118] p-4 flex items-center justify-between gap-4 transition-colors hover:border-[#6366F1]/50 hover:shadow-[0_0_12px_rgba(99,102,245,0.2)]"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-white text-sm truncate">
                        {result.title}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        {formatDate(result.completed_at)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className={`text-lg font-bold ${
                          percentage === null
                            ? 'text-[#64748B]'
                            : percentage >= PASS_PERCENTAGE
                              ? 'text-[#10B981]'
                              : 'text-[#EF4444]'
                        }`}
                      >
                        {percentage === null ? '—' : `${percentage}%`}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {result.score}/{result.max_score} pts
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#6366F1]/10 bg-white/[0.02] p-3.5">
            <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#64748B]" />
            <p className="text-xs text-[#64748B]">
              Only your own completed attempts appear here. Scores are read from
              your recorded results.
            </p>
          </div>
        </section>
      </div>

      {failed && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3">
          <p className="text-sm text-red-300">
            Your dashboard data could not be loaded, so the numbers above are not
            current.
          </p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] hover:bg-white/10 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}
    </DashboardShell>
  )
}