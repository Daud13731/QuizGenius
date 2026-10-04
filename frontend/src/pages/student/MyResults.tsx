import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  FileText,
  Eye,
  Search,
  Trophy,
  XCircle,
} from 'lucide-react'
import { api } from '../../utils/api'
import DashboardShell from '../../components/dashboard/DashboardShell'
import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import { DashboardSectionLoading } from '../../components/dashboard/DashboardEmptyState'
import { studentNavItems } from '../../components/student/StudentSidebar'

interface StudentResult {
  id: number
  quiz_id: number
  quiz_title: string
  course_name?: string | null
  score: number
  max_score: number
  percentage: number
  completed_at: string
  status: string
}

interface StudentResultsSummary {
  total: number
  average_score: number
  highest_score: number
  passed_count: number
  pass_percentage: number
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function StudentMyResults() {
  const [results, setResults] = useState<StudentResult[]>([])
  const [summary, setSummary] = useState<StudentResultsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const fetchResults = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await api.get('/student/results')
      setResults(data.results || [])
      setSummary({
        total: data.total,
        average_score: data.average_score,
        highest_score: data.highest_score,
        passed_count: data.passed_count,
        pass_percentage: data.pass_percentage,
      })
    } catch (err: any) {
      console.error('Failed to fetch results', err)
      setError(err.response?.data?.detail || 'Could not load your results.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResults()
  }, [])

  // Build course filter options from the results
  const courseOptions = useMemo(() => {
    const seen = new Set<string>()
    results.forEach((r) => {
      if (r.course_name) seen.add(r.course_name)
    })
    return Array.from(seen).sort()
  }, [results])

  const filteredResults = useMemo(() => {
    return results.filter((r) => {
      const matchesCourse = selectedCourse === 'all' || r.course_name === selectedCourse
      const matchesStatus = selectedStatus === 'all' || r.status === selectedStatus
      const matchesSearch =
        searchQuery.trim() === '' ||
        r.quiz_title.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCourse && matchesStatus && matchesSearch
    })
  }, [results, selectedCourse, selectedStatus, searchQuery])

  const displayPercentage = (percentage: number) =>
    `${percentage >= 100 ? '100' : Math.round(percentage)}%`

  return (
    <DashboardShell items={studentNavItems} roleLabel="Student" fallbackName="Student">
      {/* Full-width content column: the shell already provides the 24-32px gutter
          next to the sidebar, so no extra max-width cap here. Matches the Student
          Dashboard, whose cards span the whole content area. */}
      <div className="w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            My Results
          </h1>
          <p className="text-[#94A3B8] mt-1">
            View your completed quiz attempts and performance.
          </p>
        </motion.div>

        {loading ? (
          <DashboardSectionLoading label="Loading your results…" />
        ) : error ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-10 text-center">
            <p className="text-sm text-red-300">{error}</p>
            <button
              type="button"
              onClick={fetchResults}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : summary ? (
          <>
            {/* Summary cards */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4 mb-6">
              <DashboardStatCard
                label="Completed Quizzes"
                value={summary.total}
                icon={<Award className="w-5 h-5" />}
                iconClassName="text-[#818CF8]"
              />
              <DashboardStatCard
                label="Average Score"
                value={summary.total > 0 ? `${summary.average_score}%` : '—'}
                icon={<Trophy className="w-5 h-5" />}
                iconClassName="text-[#10B981]"
              />
              <DashboardStatCard
                label="Highest Score"
                value={summary.total > 0 ? `${summary.highest_score}%` : '—'}
                icon={<Award className="w-5 h-5" />}
                iconClassName="text-[#F59E0B]"
              />
              <DashboardStatCard
                label="Passed"
                value={summary.passed_count}
                icon={<CheckCircle className="w-5 h-5" />}
                iconClassName="text-[#10B981]"
              />
            </div>

            {/* Results list */}
            {filteredResults.length === 0 ? (
              <div className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] px-6 py-12 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <p className="mt-4 text-white font-medium">No quiz results yet.</p>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Complete a quiz to see your results and performance here.
                </p>
                <Link
                  to="/student/quizzes"
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 transition-all"
                >
                  <BookOpen className="w-4 h-4" />
                  View Available Quizzes
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredResults.map((result, idx) => {
                  const passed = result.percentage >= summary.pass_percentage
                  return (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className="rounded-2xl border border-[#6366F1]/10 bg-[#11111a] p-4 transition-colors hover:border-[#6366F1]/50 hover:shadow-[0_0_12px_rgba(99,102,245,0.2)]"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                          <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-[#6366F1]/20 to-[#8B5CF6]/10 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-[#818CF8]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="font-semibold text-white text-base sm:text-lg truncate">
                                {result.quiz_title}
                              </h3>
                              {passed ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold uppercase tracking-wide">
                                  <CheckCircle className="w-3 h-3" />
                                  Passed
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-semibold uppercase tracking-wide">
                                  <XCircle className="w-3 h-3" />
                                  Failed
                                </span>
                              )}
                            </div>
                            {result.course_name && (
                              <p className="text-sm text-[#94A3B8] mt-0.5 truncate">
                                {result.course_name}
                              </p>
                            )}
                            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#64748B]">
                              <span className="inline-flex items-center gap-1.5">
                                <Award className="w-3.5 h-3.5" />
                                {result.score} / {result.max_score} pts
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Trophy className="w-3.5 h-3.5" />
                                {displayPercentage(result.percentage)}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDate(result.completed_at)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <Link
                          to={`/quiz/${result.quiz_id}/results?attempt_id=${result.id}`}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#6366F1]/25 bg-[#6366F1]/10 px-5 py-2.5 text-sm font-semibold text-[#A5B4FC] hover:bg-[#6366F1]/20 hover:border-[#6366F1]/40 transition-colors duration-200"
                        >
                          <Eye className="w-4 h-4" />
                          View Result
                        </Link>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}

            {/* Filters (only show if there are results) */}
            {filteredResults.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] p-4">
                {/* Three filters share the full width once there is room for them, so no
                    dead space opens up on wide screens. */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="block text-xs text-[#64748B] mb-1.5">
                      Course
                    </label>
                    <select
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#11111a] border border-[#6366F1]/10 text-sm text-white focus:outline-none focus:border-[#6366F1]/50"
                    >
                      <option value="all" className="bg-[#0D0D14]">
                        All Courses
                      </option>
                      {courseOptions.map((course) => (
                        <option key={course} value={course} className="bg-[#0D0D14]">
                          {course}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#64748B] mb-1.5">
                      Status
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#11111a] border border-[#6366F1]/10 text-sm text-white focus:outline-none focus:border-[#6366F1]/50"
                    >
                      <option value="all" className="bg-[#0D0D14]">
                        All
                      </option>
                      <option value="passed" className="bg-[#0D0D14]">
                        Passed
                      </option>
                      <option value="failed" className="bg-[#0D0D14]">
                        Failed
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#64748B] mb-1.5">
                      Search
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search results..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-3.5 py-2.5 pl-10 rounded-xl bg-[#11111a] border border-[#6366F1]/10 text-sm text-white placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]/50"
                      />
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </DashboardShell>
  )
}
