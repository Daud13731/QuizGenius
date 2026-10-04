import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  FileText,
  ListChecks,
  TrendingUp,
  Users,
} from 'lucide-react'
import { motion } from 'framer-motion'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'
import { api } from '../../utils/api'

interface AnalyticsTotals {
  total_attempts: number
  completed_attempts: number
  average_score: number | null
  pass_rate: number | null
  pass_percentage: number
  active_students: number
  enrolled_students: number
  total_quizzes: number
  total_courses: number
}

interface QuizPerformance {
  quiz_id: number
  title: string
  course_name: string | null
  attempts: number
  completed_attempts: number
  average_score: number | null
  highest_score: number | null
  lowest_score: number | null
}

interface StudentPerformance {
  student_id: number
  name: string
  email: string
  courses: string[]
  quizzes_attempted: number
  average_score: number | null
}

interface EngagementPoint {
  bucket: string
  label: string
  attempts: number
  students: number
}

interface AnalyticsData {
  courses: { id: number; name: string }[]
  totals: AnalyticsTotals
  quiz_performance: QuizPerformance[]
  difficulty_distribution: { difficulty: string; count: number }[]
  engagement: EngagementPoint[]
  student_performance: StudentPerformance[]
}

const PERIODS = [
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'all', label: 'All Time' },
]

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: '#10B981',
  Medium: '#F59E0B',
  Hard: '#EF4444',
}

const cardClass = 'rounded-2xl border border-white/10 bg-[#111118] p-5'
const tooltipStyle = {
  backgroundColor: '#0D0D14',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '12px',
  color: '#F8FAFC',
  fontSize: '12px',
}

const emptyStateClass =
  'flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/10 bg-white/[0.01] px-6 py-10 text-center'

export default function Analytics() {
  const [period, setPeriod] = useState('30d')
  const [courseId, setCourseId] = useState<string>('all')
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [courses, setCourses] = useState<{ id: number; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get('/teacher/analytics', {
        params: {
          period,
          course_id: courseId === 'all' ? undefined : Number(courseId),
        },
      })
      setData(response.data)
      setCourses(response.data.courses || [])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not load analytics.')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [period, courseId])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  const totals = data?.totals
  const hasAttempts = (totals?.total_attempts ?? 0) > 0

  // Only quizzes that actually have completed attempts can show an average.
  const scoredQuizzes = (data?.quiz_performance || []).filter(
    (quiz) => quiz.average_score !== null && quiz.completed_attempts > 0
  )
  const avgScoreChart = scoredQuizzes.slice(0, 12).map((quiz) => ({
    quiz: quiz.title.length > 22 ? `${quiz.title.slice(0, 22)}…` : quiz.title,
    score: quiz.average_score,
  }))

  const difficultyTotal = (data?.difficulty_distribution || []).reduce(
    (sum, row) => sum + row.count,
    0
  )
  const difficultyChart = (data?.difficulty_distribution || []).map((row) => ({
    name: row.difficulty,
    value: difficultyTotal > 0 ? Math.round((row.count / difficultyTotal) * 100) : 0,
    count: row.count,
    color: DIFFICULTY_COLORS[row.difficulty] || '#6366F1',
  }))

  const engagementChart = data?.engagement || []
  const engagementHasData = engagementChart.some((point) => point.attempts > 0)

  const summaryCards = totals
    ? [
        {
          label: 'Total Quiz Attempts',
          value: totals.total_attempts.toLocaleString(),
          icon: FileText,
          accent: '#818CF8',
        },
        {
          label: 'Average Score',
          value: totals.average_score !== null ? `${totals.average_score}%` : '—',
          icon: TrendingUp,
          accent: '#10B981',
        },
        {
          label: 'Active Students',
          value: totals.active_students.toLocaleString(),
          icon: Users,
          accent: '#EC4899',
        },
        {
          label: 'Quizzes Completed',
          value: totals.completed_attempts.toLocaleString(),
          icon: ListChecks,
          accent: '#F59E0B',
        },
        // Pass rate uses QuizGenius' existing pass mark; hidden when not available.
        ...(totals.pass_rate !== null
          ? [
              {
                label: `Pass Rate (≥ ${totals.pass_percentage}%)`,
                value: `${totals.pass_rate}%`,
                icon: CheckCircle2,
                accent: '#22D3EE',
              },
            ]
          : []),
      ]
    : []

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8" style={{ background: '#0A0A0F' }}>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            {/* Header + filters */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">Analytics</h1>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Real performance from your courses, quizzes and student attempts
                  {totals ? ` · ${totals.total_quizzes} quiz${totals.total_quizzes === 1 ? '' : 'zes'} in scope` : ''}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <label htmlFor="course-filter" className="text-xs font-medium text-[#64748B]">
                    Course
                  </label>
                  <select
                    id="course-filter"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    disabled={loading}
                    className="rounded-xl border border-white/10 bg-[#111118] px-3.5 py-2 text-sm text-white outline-none transition focus:border-[#6366F1] disabled:opacity-60"
                  >
                    <option value="all">All Courses</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#111118] p-1">
                  {PERIODS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPeriod(option.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        period === option.id
                          ? 'bg-[#6366F1] text-white'
                          : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Summary cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {loading && !data
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className={`${cardClass} animate-pulse`}>
                      <div className="h-4 w-24 rounded bg-white/5" />
                      <div className="mt-3 h-7 w-16 rounded bg-white/10" />
                    </div>
                  ))
                : summaryCards.map((card) => {
                    const Icon = card.icon
                    return (
                      <div key={card.label} className={cardClass}>
                        <div className="flex items-center gap-2 text-[#64748B]">
                          <Icon className="w-4 h-4" style={{ color: card.accent }} />
                          <span className="text-xs font-medium">{card.label}</span>
                        </div>
                        <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
                      </div>
                    )
                  })}
            </div>

            {/* Charts */}
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <section className={cardClass}>
                <h2 className="text-base font-semibold text-white">Average Score by Quiz</h2>
                <p className="mt-1 text-xs text-[#64748B]">Average of completed attempts</p>
                {loading ? (
                  <div className="mt-4 h-64 animate-pulse rounded-xl bg-white/[0.02]" />
                ) : avgScoreChart.length > 0 ? (
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={avgScoreChart} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="quiz" stroke="#64748B" fontSize={11} interval={0} angle={-18} textAnchor="end" height={52} />
                        <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} unit="%" />
                        <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`${value}%`, 'Average']} />
                        <Bar dataKey="score" fill="#6366F1" radius={[6, 6, 0, 0]} maxBarSize={46} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className={`mt-4 ${emptyStateClass}`}>
                    <BarChart3 className="w-5 h-5 text-[#64748B]" />
                    <p className="text-sm font-medium text-[#94A3B8]">No quiz performance data yet.</p>
                    <p className="text-xs text-[#64748B]">
                      Analytics will appear after students complete quizzes.
                    </p>
                  </div>
                )}
              </section>

              {difficultyChart.length > 0 && (
                <section className={cardClass}>
                  <h2 className="text-base font-semibold text-white">Question Difficulty</h2>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {difficultyTotal.toLocaleString()} questions in the selected quizzes
                  </p>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={difficultyChart}
                          cx="50%"
                          cy="50%"
                          innerRadius={54}
                          outerRadius={82}
                          paddingAngle={4}
                          dataKey="value"
                          stroke="#111118"
                          strokeWidth={2}
                        >
                          {difficultyChart.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={tooltipStyle}
                          formatter={(value: number, _name: string, item: any) => [
                            `${value}% (${item.payload.count} questions)`,
                            item.payload.name,
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 flex flex-wrap justify-center gap-4">
                    {difficultyChart.map((item) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                        <span className="text-xs text-[#94A3B8]">
                          {item.name}: {item.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Engagement */}
            <section className={`${cardClass} mt-5`}>
              <h2 className="text-base font-semibold text-white">Student Engagement Over Time</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Quiz attempts per {period === 'all' ? 'month' : 'day'}
                {totals ? ` · ${totals.enrolled_students} enrolled student${totals.enrolled_students === 1 ? '' : 's'}` : ''}
              </p>
              {loading ? (
                <div className="mt-4 h-72 animate-pulse rounded-xl bg-white/[0.02]" />
              ) : engagementHasData ? (
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={engagementChart} margin={{ top: 8, right: 12, left: -22, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                      <XAxis dataKey="label" stroke="#64748B" fontSize={11} minTickGap={18} />
                      <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Line
                        type="monotone"
                        dataKey="attempts"
                        name="Attempts"
                        stroke="#6366F1"
                        strokeWidth={2.5}
                        dot={{ fill: '#6366F1', r: 3, strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: '#8B5CF6', strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className={`mt-4 ${emptyStateClass}`}>
                  <BarChart3 className="w-5 h-5 text-[#64748B]" />
                  <p className="text-sm font-medium text-[#94A3B8]">No attempts recorded yet.</p>
                  <p className="text-xs text-[#64748B]">
                    Try a wider date range or publish a quiz for your students.
                  </p>
                </div>
              )}
            </section>

            {/* Quiz performance table */}
            <section className={`${cardClass} mt-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">Quiz Performance</h2>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Real attempts and scores for your quizzes
                  </p>
                </div>
                <Link
                  to="/teacher/results"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition hover:border-[#6366F1]/50 hover:text-white"
                >
                  View all results
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loading ? (
                <div className="mt-4 h-40 animate-pulse rounded-xl bg-white/[0.02]" />
              ) : (data?.quiz_performance || []).length > 0 ? (
                <div className="mt-4 -mx-2 overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-[#64748B]">
                        <th className="px-3 py-2.5 font-semibold">Quiz</th>
                        <th className="px-3 py-2.5 font-semibold">Course</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Attempts</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Average Score</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Highest</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Lowest</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {data!.quiz_performance.map((quiz) => (
                        <tr key={quiz.quiz_id} className="transition hover:bg-white/[0.02]">
                          <td className="px-3 py-3 font-medium text-white">{quiz.title}</td>
                          <td className="px-3 py-3 text-[#94A3B8]">{quiz.course_name || 'Unassigned'}</td>
                          <td className="px-3 py-3 text-right text-white">{quiz.attempts}</td>
                          <td className="px-3 py-3 text-right text-white">
                            {quiz.average_score !== null ? `${quiz.average_score}%` : '—'}
                          </td>
                          <td className="px-3 py-3 text-right text-[#10B981]">
                            {quiz.highest_score !== null ? `${quiz.highest_score}%` : '—'}
                          </td>
                          <td className="px-3 py-3 text-right text-[#F59E0B]">
                            {quiz.lowest_score !== null ? `${quiz.lowest_score}%` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={`mt-4 ${emptyStateClass}`}>
                  <FileText className="w-5 h-5 text-[#64748B]" />
                  <p className="text-sm font-medium text-[#94A3B8]">
                    {hasAttempts ? 'No quizzes in this selection.' : 'No quizzes yet.'}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Create a quiz or choose a different course filter.
                  </p>
                </div>
              )}
            </section>

            {/* Student performance */}
            <section className={`${cardClass} mt-5`}>
              <h2 className="text-base font-semibold text-white">Student Performance</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Only students enrolled in your courses
              </p>

              {loading ? (
                <div className="mt-4 h-40 animate-pulse rounded-xl bg-white/[0.02]" />
              ) : (data?.student_performance || []).length > 0 ? (
                <div className="mt-4 -mx-2 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-[#64748B]">
                        <th className="px-3 py-2.5 font-semibold">Student</th>
                        <th className="px-3 py-2.5 font-semibold">Course</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Quizzes Attempted</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Average Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {data!.student_performance.map((student) => (
                        <tr key={student.student_id} className="transition hover:bg-white/[0.02]">
                          <td className="px-3 py-3">
                            <p className="font-medium text-white">{student.name}</p>
                            <p className="text-xs text-[#64748B]">{student.email}</p>
                          </td>
                          <td className="px-3 py-3 text-[#94A3B8]">
                            {student.courses.length > 0 ? student.courses.join(', ') : '—'}
                          </td>
                          <td className="px-3 py-3 text-right text-white">{student.quizzes_attempted}</td>
                          <td className="px-3 py-3 text-right text-white">
                            {student.average_score !== null ? `${student.average_score}%` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={`mt-4 ${emptyStateClass}`}>
                  <Users className="w-5 h-5 text-[#64748B]" />
                  <p className="text-sm font-medium text-[#94A3B8]">No attempts recorded yet.</p>
                  <p className="text-xs text-[#64748B]">
                    Student activity appears here once your enrolled students attempt a quiz.
                  </p>
                </div>
              )}
            </section>
          </motion.div>
        </div>
      </main>
    </div>
  )
}