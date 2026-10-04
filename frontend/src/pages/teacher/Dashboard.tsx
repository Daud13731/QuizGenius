import { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { FileText, Users, Search, Download, Eye, X, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../utils/api'
import { CourseSection, useCourses } from '../../components/teacher/CourseManager'
import TeacherSidebar, { teacherNavIdForPath } from '../../components/teacher/TeacherSidebar'

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [results, setResults] = useState<any[]>([])
  const [quizzes, setQuizzes] = useState<any[]>([])
  const [resultsLoading, setResultsLoading] = useState(false)
  const [quizLoading, setQuizLoading] = useState(false)
  const [selectedQuizId, setSelectedQuizId] = useState<number | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [passFilter, setPassFilter] = useState<'all' | 'pass' | 'fail'>('all')
  const [selectedAttempt, setSelectedAttempt] = useState<any>(null)
  const [showDetail, setShowDetail] = useState(false)
  const [metrics, setMetrics] = useState({ total_courses: 0, total_quizzes: 0, active_students: 0 })
  const { courses, loading: coursesLoading, loadError: coursesError } = useCourses()
  const { user } = useAuth()
  const location = useLocation()

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const fetchResults = useCallback(async (quizId: number | 'all' = selectedQuizId) => {
    setResultsLoading(true)
    try {
      const response = await api.get('/teacher/student-results', {
        params: { quiz_id: quizId === 'all' ? undefined : quizId }
      })
      setResults(response.data.attempts || [])
    } catch (error: any) {
      console.error('Failed to fetch student results:', error)
    } finally {
      setResultsLoading(false)
    }
  }, [selectedQuizId])

  const fetchQuizzes = useCallback(async () => {
    setQuizLoading(true)
    try {
      const response = await api.get('/teacher/quizzes', { params: { limit: 1000 } })
      setQuizzes(response.data.quizzes || [])
    } catch (error: any) {
      console.error('Failed to fetch quizzes:', error)
    } finally {
      setQuizLoading(false)
    }
  }, [])

  const exportCSV = () => {
    const headers = ['Student Name', 'Email', 'Quiz', 'Subject', 'Score', 'Total', 'Percentage', 'Pass/Fail', 'Date']
    const rows = filteredResults.map(r => [
      r.student_name, r.student_email, r.quiz_title, r.subject,
      r.score, r.total, `${r.percentage}%`, r.passed ? 'Pass' : 'Fail', r.attempted_at
    ])
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'student_results.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const viewAttemptDetails = async (attemptId: number) => {
    try {
      const response = await api.get(`/teacher/student-results/${attemptId}/details`)
      setSelectedAttempt(response.data)
      setShowDetail(true)
    } catch (error) {
      console.error('Failed to fetch attempt details:', error)
    }
  }

  useEffect(() => {
    const path = location.pathname.split('/')[2]
    if (path && teacherNavIdForPath(location.pathname)) {
      setActiveTab(path)
    }
  }, [location.pathname])

  useEffect(() => {
    fetchQuizzes()
  }, [fetchQuizzes])

  useEffect(() => {
    if (activeTab === 'results') {
      fetchResults(selectedQuizId)
    }
  }, [activeTab, selectedQuizId, fetchResults])

  const filteredResults = results.filter(r => {
    const matchSearch = !searchQuery ||
      r.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.quiz_title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchFilter = passFilter === 'all' ||
      (passFilter === 'pass' && r.passed) ||
      (passFilter === 'fail' && !r.passed)
    return matchSearch && matchFilter
  })

  const selectedQuiz = quizzes.find(q => q.id === selectedQuizId)

  const fetchMetrics = useCallback(async () => {
    try {
      const response = await api.get('/teacher/dashboard/metrics')
      setMetrics({
        total_courses: response.data.total_courses ?? 0,
        total_quizzes: response.data.total_quizzes ?? 0,
        active_students: response.data.active_students ?? 0,
      })
    } catch (error) {
      console.error('Failed to fetch dashboard metrics:', error)
    }
  }, [])

  useEffect(() => {
    fetchMetrics()
  }, [fetchMetrics])

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8" style={{ background: '#0A0A0F' }}>
          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-white">
              {getGreeting()}, {user?.full_name?.split(' ')[0] || 'Teacher'}
            </h1>
            <p className="text-[#94A3B8] mt-1">
              Manage your courses, students and quizzes from one place.
            </p>
          </motion.div>

          {/* Metrics Grid */}
          <div className="grid sm:grid-cols-3 gap-6 mb-8">
            {[
              { label: 'Total Courses', value: metrics.total_courses, icon: <BookOpen className="w-5 h-5" />, color: 'text-[#818CF8]' },
              { label: 'Total Students', value: metrics.active_students, icon: <Users className="w-5 h-5" />, color: 'text-[#10B981]' },
              { label: 'Total Quizzes', value: metrics.total_quizzes, icon: <FileText className="w-5 h-5" />, color: 'text-[#8B5CF6]' },
            ].map((metric, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="metric-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`metric-icon ${metric.color}`}>{metric.icon}</span>
                  <span className="text-2xl font-bold text-white">{metric.value}</span>
                </div>
                <p className="text-[#94A3B8]">{metric.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Courses */}
          {activeTab === 'dashboard' && (
            <CourseSection
              courses={courses}
              loading={coursesLoading}
              loadError={coursesError}
              showOpenAction
              showCreateAction={false}
            />
          )}

          {activeTab === 'results' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold text-white">Student Results</h2>
                <div className="flex items-center gap-3">
                  <select
                    value={selectedQuizId}
                    onChange={(e) => setSelectedQuizId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                    disabled={quizLoading}
                    className="px-4 py-2 text-sm bg-[#111118] border border-white/8 rounded-xl text-white focus:outline-none focus:border-[#6366F1] disabled:opacity-50"
                  >
                    <option value="all">All Quizzes</option>
                    {quizLoading && <option value="loading" disabled>Loading quizzes...</option>}
                    {quizzes.map((quiz) => (
                      <option key={quiz.id} value={quiz.id}>
                        {quiz.title}
                      </option>
                    ))}
                  </select>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="text"
                      placeholder="Search student or quiz..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-2 text-sm bg-[#111118] border border-white/8 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1]"
                    />
                  </div>
                  <select
                    value={passFilter}
                    onChange={(e) => setPassFilter(e.target.value as 'all' | 'pass' | 'fail')}
                    className="px-4 py-2 text-sm bg-[#111118] border border-white/8 rounded-xl text-white focus:outline-none focus:border-[#6366F1]"
                  >
                    <option value="all">All</option>
                    <option value="pass">Pass</option>
                    <option value="fail">Fail</option>
                  </select>
                  <button
                    onClick={exportCSV}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-[#6366F1] hover:bg-[#818CF8] text-white rounded-xl transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Export CSV
                  </button>
                </div>
              </div>

              {selectedQuiz && (
                <div className="mb-5 p-4 rounded-xl bg-[#0A0A0F] border border-white/6">
                  <p className="text-sm font-semibold text-white">{selectedQuiz.title}</p>
                  <p className="text-xs text-[#64748B] mt-1">
                    {results.length} student{results.length === 1 ? '' : 's'} attempted this quiz. Select an attempt to view complete answers.
                  </p>
                </div>
              )}

              {resultsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full"
                  />
                </div>
              ) : filteredResults.length === 0 ? (
                <p className="text-center text-[#64748B] py-12">No results found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/8">
                        <th className="pb-3 px-4 text-sm font-semibold text-[#94A3B8]">Student Name</th>
                        <th className="pb-3 px-4 text-sm font-semibold text-[#94A3B8]">Quiz Title</th>
                        <th className="pb-3 px-4 text-sm font-semibold text-[#94A3B8]">Score</th>
                        <th className="pb-3 px-4 text-sm font-semibold text-[#94A3B8]">Percentage</th>
                        <th className="pb-3 px-4 text-sm font-semibold text-[#94A3B8]">Pass/Fail</th>
                        <th className="pb-3 px-4 text-sm font-semibold text-[#94A3B8]">Date & Time</th>
                        <th className="pb-3 px-4 text-sm font-semibold text-[#94A3B8]">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredResults.map((r) => (
                        <tr key={r.attempt_id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                {r.student_name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-white">{r.student_name}</p>
                                <p className="text-xs text-[#64748B]">{r.student_email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <p className="text-sm text-white">{r.quiz_title}</p>
                            <p className="text-xs text-[#64748B]">{r.subject}</p>
                          </td>
                          <td className="py-4 px-4 text-sm text-white font-medium">{r.score}/{r.total}</td>
                          <td className="py-4 px-4 text-sm text-white">{r.percentage}%</td>
                          <td className="py-4 px-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              r.passed
                                ? 'bg-[#10B981]/20 text-[#10B981]'
                                : 'bg-[#EF4444]/20 text-[#EF4444]'
                            }`}>
                              {r.passed ? 'Pass' : 'Fail'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-sm text-[#94A3B8]">{r.attempted_at}</td>
                          <td className="py-4 px-4">
                            <button
                              onClick={() => viewAttemptDetails(r.attempt_id)}
                              className="p-2 hover:bg-white/5 rounded-lg text-[#818CF8] hover:text-white transition-colors"
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>

      {/* Attempt Detail Modal */}
      {showDetail && selectedAttempt && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={() => setShowDetail(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl p-6 md:p-8 overflow-y-auto max-h-[80vh]"
            style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Attempt Details</h3>
              <button onClick={() => setShowDetail(false)} className="p-2 hover:bg-white/5 rounded-lg text-[#64748B] hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-white/8">
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Student</p>
                  <p className="text-sm font-medium text-white">{selectedAttempt.student_name}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Email</p>
                  <p className="text-sm text-white">{selectedAttempt.student_email}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Quiz</p>
                  <p className="text-sm text-white">{selectedAttempt.quiz_title}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Score</p>
                  <p className="text-sm text-white font-semibold">{selectedAttempt.score} / {selectedAttempt.max_score} ({selectedAttempt.percentage}%)</p>
                </div>
              </div>
              <h4 className="text-sm font-semibold text-[#94A3B8] mt-4">Questions</h4>
              {selectedAttempt.questions?.map((q: any, idx: number) => (
                <div key={q.question_id || idx} className="p-4 rounded-xl bg-[#0A0A0F] border border-white/6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#818CF8]">Q{idx + 1}</span>
                    <span className={`text-xs font-semibold ${q.is_correct ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                      {q.is_correct ? 'Correct' : 'Incorrect'} · {q.points_earned}/{q.total_points} pts
                    </span>
                  </div>
                  <p className="text-sm text-white mb-2">{q.text}</p>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[#64748B] mb-1">Student Answer</p>
                      <p className={`${q.is_correct ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>{q.student_answer || 'No answer'}</p>
                    </div>
                    {!q.is_correct && (
                      <div>
                        <p className="text-[#64748B] mb-1">Correct Answer</p>
                        <p className="text-[#818CF8]">{q.correct_answer}</p>
                      </div>
                    )}
                  </div>
                  {q.feedback && (
                    <div className="mt-3 p-3 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20">
                      <p className="text-xs text-[#818CF8]">{q.feedback}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
