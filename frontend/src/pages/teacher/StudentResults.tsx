import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Download,
  FileText,
  FileSpreadsheet,
  Search,
  XCircle,
} from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { api } from '../../utils/api'
import { PdfReport, PDF_MUTED, downloadBlob, resultFileName } from '../../utils/pdf'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'

interface AttemptResult {
  attempt_id: number
  student_name: string
  student_email: string
  quiz_id: number
  quiz_title: string
  subject: string
  score: number
  total: number
  percentage: number
  passed: boolean
  attempted_at: string
}

const controlClass =
  'rounded-xl border border-white/10 bg-[#111118] px-3.5 py-2 text-sm text-white outline-none transition focus:border-[#6366F1] disabled:opacity-60'

/** Rounds scores for display only (0.6666… -> 0.67). Storage is untouched. */
function formatScore(value: number): string {
  if (value === null || value === undefined) return '0'
  return Number.isInteger(value) ? String(value) : Number(value.toFixed(2)).toString()
}

function formatDate(value: string): string {
  if (!value) return '—'
  return value.replace('T', ' ')
}

export default function StudentResults() {
  const [attempts, setAttempts] = useState<AttemptResult[]>([])
  const [quizzes, setQuizzes] = useState<any[]>([])
  const [courses, setCourses] = useState<{ id: number; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [filterLoading, setFilterLoading] = useState(true)
  const [selectedQuizId, setSelectedQuizId] = useState<number | 'all'>('all')
  const [selectedCourseId, setSelectedCourseId] = useState<number | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [passFilter, setPassFilter] = useState<'all' | 'pass' | 'fail'>('all')
  const [downloadingId, setDownloadingId] = useState<number | null>(null)

  // ── Filters data (real courses and quizzes owned by this teacher) ────────
  const fetchFilters = useCallback(async () => {
    setFilterLoading(true)
    try {
      const [quizResponse, courseResponse] = await Promise.all([
        api.get('/teacher/quizzes', { params: { limit: 1000 } }),
        api.get('/teacher/courses'),
      ])
      setQuizzes(quizResponse.data.quizzes || [])
      setCourses(courseResponse.data.courses || [])
    } catch (error) {
      console.error('Failed to load filter options:', error)
    } finally {
      setFilterLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFilters()
  }, [fetchFilters])

  // ── Results (server applies the real quiz ownership filter) ───────────────
  const fetchResults = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api.get('/teacher/student-results', {
        params: { quiz_id: selectedQuizId === 'all' ? undefined : selectedQuizId },
      })
      setAttempts(response.data.attempts || [])
    } catch (error) {
      console.error('Failed to fetch student results:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedQuizId])

  useEffect(() => {
    fetchResults()
  }, [fetchResults])

  const courseNameById = useMemo(() => {
    const map = new Map<number, string>()
    courses.forEach((course) => map.set(course.id, course.name))
    return map
  }, [courses])

  const courseNameByQuizId = useMemo(() => {
    const map = new Map<number, string | null>()
    quizzes.forEach((quiz) => {
      if (quiz?.course_id) {
        map.set(quiz.id, courseNameById.get(quiz.course_id) || null)
      } else {
        map.set(quiz.id, null)
      }
    })
    return map
  }, [quizzes, courseNameById])

  // Quizzes offered in the dropdown follow the selected course.
  const availableQuizzes = useMemo(() => {
    if (selectedCourseId === 'all') return quizzes
    return quizzes.filter((quiz) => quiz.course_id === selectedCourseId)
  }, [quizzes, selectedCourseId])

  const filteredResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return attempts.filter((attempt) => {
      const matchesCourse =
        selectedCourseId === 'all' || courseNameByQuizId.get(attempt.quiz_id) === courses.find((c) => c.id === selectedCourseId)?.name
      const matchesStatus =
        passFilter === 'all' ||
        (passFilter === 'pass' && attempt.passed) ||
        (passFilter === 'fail' && !attempt.passed)
      const matchesSearch =
        !query ||
        attempt.student_name?.toLowerCase().includes(query) ||
        attempt.student_email?.toLowerCase().includes(query) ||
        attempt.quiz_title?.toLowerCase().includes(query)
      return matchesCourse && matchesStatus && matchesSearch
    })
  }, [attempts, selectedCourseId, courseNameByQuizId, courses, passFilter, searchQuery])

  // Summary values come from the currently loaded (real) result rows.
  const stats = useMemo(() => {
    const total = attempts.length
    const passed = attempts.filter((attempt) => attempt.passed).length
    const failed = total - passed
    const average = total
      ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.percentage || 0), 0) / total)
      : null
    return { total, passed, failed, average }
  }, [attempts])

  const handleCourseChange = (value: string) => {
    const nextCourse = value === 'all' ? 'all' : Number(value)
    setSelectedCourseId(nextCourse)
    // Keep the quiz selection valid for the new course.
    if (nextCourse !== 'all') {
      const stillValid = quizzes.some(
        (quiz) => quiz.id === selectedQuizId && quiz.course_id === nextCourse
      )
      if (!stillValid) setSelectedQuizId('all')
    }
  }

  // ── Export CSV (unchanged purpose: the filtered list) ─────────────────────
  const exportCSV = () => {
    const headers = [
      'Student Name',
      'Email',
      'Quiz',
      'Subject',
      'Course',
      'Score',
      'Total',
      'Percentage',
      'Pass/Fail',
      'Date & Time',
    ]
    const rows = filteredResults.map((attempt) => [
      attempt.student_name,
      attempt.student_email,
      attempt.quiz_title,
      attempt.subject,
      courseNameByQuizId.get(attempt.quiz_id) || '',
      formatScore(attempt.score),
      formatScore(attempt.total),
      `${attempt.percentage}%`,
      attempt.passed ? 'Pass' : 'Fail',
      attempt.attempted_at,
    ])
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    downloadBlob(blob, 'student_results.csv')
  }

  // ── Per-attempt PDF (same real data the old details popup showed) ─────────
  const downloadResultPdf = async (attemptId: number) => {
    if (downloadingId !== null) return
    setDownloadingId(attemptId)
    try {
      const response = await api.get(`/teacher/student-results/${attemptId}/details`)
      const detail = response.data
      const courseName = courseNameByQuizId.get(detail.quiz_id) || null

      const report = new PdfReport()
      report.header('QUIZGENIUS', 'Student Quiz Result')

      report.sectionTitle('Student Information')
      report.fields([
        { label: 'Student Name', value: detail.student_name || '—' },
        { label: 'Email', value: detail.student_email || '—' },
      ])

      const quizFields = [
        { label: 'Quiz Title', value: detail.quiz_title || '—' },
        { label: 'Attempt Date', value: formatDate(detail.attempted_at) },
      ]
      if (courseName) {
        quizFields.push({ label: 'Course', value: courseName })
        quizFields.push({ label: 'Total Questions', value: String(detail.questions?.length ?? 0) })
      } else {
        quizFields.push({ label: 'Subject', value: detail.subject || '—' })
      }
      report.sectionTitle('Quiz Information')
      report.fields(quizFields)

      report.sectionTitle('Performance')
      report.fields([
        { label: 'Score', value: `${formatScore(detail.score)} / ${formatScore(detail.max_score)}` },
        { label: 'Percentage', value: `${detail.percentage}%` },
        { label: 'Status', value: detail.passed ? 'Pass' : 'Fail' },
        { label: 'Questions', value: String(detail.questions?.length ?? 0) },
      ])

      const questions = detail.questions || []
      report.sectionTitle('Question Details')
      if (questions.length === 0) {
        report.paragraph('No question-level answers were recorded for this attempt.', { color: PDF_MUTED })
      } else {
        questions.forEach((question: any, index: number) => {
          report.questionBlock(
            index + 1,
            question.text || '',
            question.student_answer || 'No answer',
            question.correct_answer || '—',
            Boolean(question.is_correct),
            `${formatScore(question.points_earned ?? 0)} / ${formatScore(question.total_points ?? 0)} pts`
          )
        })
      }

      downloadBlob(report.toBlob(), resultFileName(detail.student_name, detail.quiz_title))
    } catch (error) {
      console.error('Failed to generate result PDF:', error)
      toast.error('Could not generate result PDF. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  const summaryCards = [
    { label: 'Total Attempts', value: stats.total.toLocaleString(), icon: FileText, accent: '#818CF8' },
    { label: 'Passed', value: stats.passed.toLocaleString(), icon: CheckCircle2, accent: '#10B981' },
    { label: 'Failed', value: stats.failed.toLocaleString(), icon: XCircle, accent: '#EF4444' },
    {
      label: 'Average Score',
      value: stats.average !== null ? `${stats.average}%` : '—',
      icon: CheckCircle2,
      accent: '#F59E0B',
    },
  ]

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8" style={{ background: '#0A0A0F' }}>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            {/* Header */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Student Results</h1>
              <p className="mt-1 text-sm text-[#94A3B8]">Review and export student quiz performance.</p>
            </div>

            {/* Summary cards */}
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {summaryCards.map((card) => {
                const Icon = card.icon
                return (
                  <div key={card.label} className="rounded-2xl border border-white/10 bg-[#111118] px-4 py-3.5">
                    <div className="flex items-center gap-2 text-[#64748B]">
                      <Icon className="w-4 h-4" style={{ color: card.accent }} />
                      <span className="text-xs font-medium">{card.label}</span>
                    </div>
                    <p className="mt-1.5 text-xl font-bold text-white">{card.value}</p>
                  </div>
                )
              })}
            </div>

            {/* Filters */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#111118] p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:flex lg:items-center">
                  <div className="flex items-center gap-2">
                    <label htmlFor="course-filter" className="w-14 shrink-0 text-xs font-medium text-[#64748B]">
                      Course
                    </label>
                    <select
                      id="course-filter"
                      value={String(selectedCourseId)}
                      onChange={(e) => handleCourseChange(e.target.value)}
                      disabled={filterLoading}
                      className={`${controlClass} w-full lg:w-52`}
                    >
                      <option value="all">All Courses</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="quiz-filter" className="w-14 shrink-0 text-xs font-medium text-[#64748B]">
                      Quiz
                    </label>
                    <select
                      id="quiz-filter"
                      value={String(selectedQuizId)}
                      onChange={(e) => setSelectedQuizId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                      disabled={filterLoading}
                      className={`${controlClass} w-full lg:w-52`}
                    >
                      <option value="all">All Quizzes</option>
                      {availableQuizzes.map((quiz) => (
                        <option key={quiz.id} value={quiz.id}>
                          {quiz.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="status-filter" className="w-14 shrink-0 text-xs font-medium text-[#64748B]">
                      Status
                    </label>
                    <select
                      id="status-filter"
                      value={passFilter}
                      onChange={(e) => setPassFilter(e.target.value as 'all' | 'pass' | 'fail')}
                      className={`${controlClass} w-full lg:w-36`}
                    >
                      <option value="all">All Status</option>
                      <option value="pass">Pass</option>
                      <option value="fail">Fail</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="search" className="w-14 shrink-0 text-xs font-medium text-[#64748B]">
                      Search
                    </label>
                    <div className="relative w-full">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                      <input
                        id="search"
                        type="text"
                        placeholder="Search student or quiz..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`${controlClass} w-full pl-9 placeholder-[#4B5563]`}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={exportCSV}
                  disabled={filteredResults.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:border-[#6366F1]/50 hover:bg-white/10 disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Export CSV
                </button>
              </div>
            </div>

            {/* Results table */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#111118] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-white">
                  All Attempts
                  <span className="ml-2 text-sm font-normal text-[#64748B]">
                    {loading ? 'Loading…' : `${filteredResults.length} of ${attempts.length}`}
                  </span>
                </h2>
                <p className="text-xs text-[#64748B]">Download a PDF for any attempt</p>
              </div>

              {loading ? (
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="h-12 animate-pulse rounded-xl bg-white/[0.02]" />
                  ))}
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="mt-4 flex flex-col items-center gap-1 rounded-xl border border-dashed border-white/10 bg-white/[0.01] px-6 py-12 text-center">
                  <FileText className="w-5 h-5 text-[#64748B]" />
                  <p className="text-sm font-medium text-[#94A3B8]">No results found.</p>
                  <p className="text-xs text-[#64748B]">
                    Student quiz attempts will appear here after completion.
                  </p>
                </div>
              ) : (
                <div className="mt-4 -mx-2 overflow-x-auto">
                  <table className="w-full min-w-[840px] text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-[#64748B]">
                        <th className="px-3 py-2.5 font-semibold">Student</th>
                        <th className="px-3 py-2.5 font-semibold">Course</th>
                        <th className="px-3 py-2.5 font-semibold">Quiz</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Score</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Percentage</th>
                        <th className="px-3 py-2.5 font-semibold">Status</th>
                        <th className="px-3 py-2.5 font-semibold">Date &amp; Time</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Result PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredResults.map((attempt) => (
                        <tr
                          key={attempt.attempt_id}
                          className="transition-colors hover:bg-white/[0.02]"
                        >
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-xs font-semibold text-white">
                                {attempt.student_name?.charAt(0).toUpperCase()}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-white">{attempt.student_name}</p>
                                <p className="truncate text-xs text-[#64748B]">{attempt.student_email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-[#94A3B8]">
                            {courseNameByQuizId.get(attempt.quiz_id) || '—'}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-white">{attempt.quiz_title}</p>
                            {attempt.subject && (
                              <p className="text-xs text-[#64748B]">{attempt.subject}</p>
                            )}
                          </td>
                          <td className="px-3 py-3 text-right font-medium tabular-nums text-white">
                            {formatScore(attempt.score)} / {formatScore(attempt.total)}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums text-white">
                            {attempt.percentage}%
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                attempt.passed
                                  ? 'bg-[#10B981]/15 text-[#10B981]'
                                  : 'bg-[#EF4444]/15 text-[#EF4444]'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  attempt.passed ? 'bg-[#10B981]' : 'bg-[#EF4444]'
                                }`}
                              />
                              {attempt.passed ? 'Pass' : 'Fail'}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-[#94A3B8]">{formatDate(attempt.attempted_at)}</td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => downloadResultPdf(attempt.attempt_id)}
                              disabled={downloadingId !== null}
                              title="Download result PDF"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] transition hover:border-[#6366F1]/50 hover:text-white disabled:opacity-50"
                            >
                              {downloadingId === attempt.attempt_id ? (
                                <>
                                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                  Generating...
                                </>
                              ) : (
                                <>
                                  <Download className="w-3.5 h-3.5" />
                                  PDF
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}