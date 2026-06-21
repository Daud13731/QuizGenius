import { useState, useEffect, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BarChart3, FileText, LayoutDashboard, Settings, Upload, LogOut, ChevronLeft, ChevronRight, Search, Download, Eye, X, BookOpen, UserCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../utils/api'

export default function StudentResults() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [activeTab, setActiveTab] = useState('results')
  const [attempts, setAttempts] = useState<any[]>([])
  const [quizzes, setQuizzes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [quizLoading, setQuizLoading] = useState(false)
  const [selectedQuizId, setSelectedQuizId] = useState<number | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [passFilter, setPassFilter] = useState<'all' | 'pass' | 'fail'>('all')
  const [selectedAttempt, setSelectedAttempt] = useState<any>(null)
  const [showDetail, setShowDetail] = useState(false)
  const { user } = useAuth()
  const location = useLocation()

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/teacher/dashboard' },
    { id: 'upload', label: 'Upload PDF', icon: <Upload className="w-5 h-5" />, path: '/teacher/upload' },
    { id: 'quizzes', label: 'My Quizzes', icon: <FileText className="w-5 h-5" />, path: '/teacher/quizzes' },
    { id: 'results', label: 'Student Results', icon: <UserCircle className="w-5 h-5" />, path: '/teacher/results' },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/teacher/analytics' },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" />, path: '/teacher/settings' },
  ]

  useEffect(() => {
    const path = location.pathname.split('/')[2]
    if (path && menuItems.some(item => item.id === path)) {
      setActiveTab(path)
    }
  }, [location.pathname])

  const fetchQuizzes = useCallback(async () => {
    setQuizLoading(true)
    try {
      const response = await api.get('/teacher/quizzes', { params: { limit: 1000 } })
      setQuizzes(response.data.quizzes || [])
    } catch (error) {
      console.error('Failed to fetch quizzes:', error)
    } finally {
      setQuizLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchQuizzes()
  }, [fetchQuizzes])

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true)
      try {
        const response = await api.get('/teacher/student-results', {
          params: { quiz_id: selectedQuizId === 'all' ? undefined : selectedQuizId }
        })
        setAttempts(response.data.attempts || [])
      } catch (error) {
        console.error('Failed to fetch student results:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [selectedQuizId])

  const filteredResults = attempts.filter(r => {
    const matchSearch = !searchQuery ||
      r.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.quiz_title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchFilter = passFilter === 'all' ||
      (passFilter === 'pass' && r.passed) ||
      (passFilter === 'fail' && !r.passed)
    return matchSearch && matchFilter
  })

  const selectedQuiz = quizzes.find(q => q.id === selectedQuizId)

  const exportCSV = () => {
    const headers = ['Student Name', 'Email', 'Quiz', 'Subject', 'Score', 'Total', 'Percentage', 'Pass/Fail', 'Date & Time']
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

  const stats = {
    total: attempts.length,
    passed: attempts.filter(r => r.passed).length,
    failed: attempts.filter(r => !r.passed).length,
    avgPct: attempts.length > 0
      ? Math.round(attempts.reduce((sum, r) => sum + r.percentage, 0) / attempts.length)
      : 0,
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      {/* Sidebar */}
      <aside
        className={`${
          isCollapsed ? 'w-20' : 'w-60'
        } sidebar-premium transition-all duration-300 hidden md:flex flex-col relative z-10`}
      >
        <div className="p-6 flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">QuizGenius</span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#64748B] hover:text-white"
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
            >
              {item.icon}
              {!isCollapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/6">
          <div className="flex items-center space-x-3 p-3 bg-[#111118] rounded-xl">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-semibold">
              {user?.full_name?.charAt(0) || 'T'}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user?.full_name || 'Teacher'}</p>
                <p className="text-xs text-[#64748B] truncate">Teacher</p>
              </div>
            )}
            <button
              onClick={() => { }}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#64748B] hover:text-white"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <main className={`flex-1 ${isCollapsed ? 'md:ml-20' : 'md:ml-64'} pt-0`}>
        <div className="p-6 md:p-8" style={{ background: '#0A0A0F' }}>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-white">Student Results</h1>
            <p className="text-[#94A3B8] mt-1">View and manage all student quiz submissions</p>
          </motion.div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Attempts', value: stats.total, color: 'from-[#6366F1] to-[#8B5CF6]' },
              { label: 'Passed', value: stats.passed, color: 'from-[#10B981] to-[#059669]' },
              { label: 'Failed', value: stats.failed, color: 'from-[#EF4444] to-[#DC2626]' },
              { label: 'Average Score', value: `${stats.avgPct}%`, color: 'from-[#F59E0B] to-[#D97706]' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="p-5 rounded-2xl border border-white/8"
                style={{ background: '#111118' }}
              >
                <p className="text-xs font-medium text-[#64748B] mb-2">{stat.label}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Filters & Export */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-white">All Attempts</h2>
              <div className="flex items-center gap-3 w-full sm:w-auto">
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
                <div className="relative flex-1 sm:flex-none">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    placeholder="Search student or quiz..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:w-56 pl-9 pr-4 py-2 text-sm bg-[#111118] border border-white/8 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1]"
                  />
                </div>
                <select
                  value={passFilter}
                  onChange={(e) => setPassFilter(e.target.value as 'all' | 'pass' | 'fail')}
                  className="px-4 py-2 text-sm bg-[#111118] border border-white/8 rounded-xl text-white focus:outline-none focus:border-[#6366F1]"
                >
                  <option value="all">All Status</option>
                  <option value="pass">Pass</option>
                  <option value="fail">Fail</option>
                </select>
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-[#6366F1] hover:bg-[#818CF8] text-white rounded-xl transition-all whitespace-nowrap"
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
                  {attempts.length} student{attempts.length === 1 ? '' : 's'} attempted this quiz. Select an attempt to view complete answers.
                </p>
              </div>
            )}

            {loading ? (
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
                      <motion.tr
                        key={r.attempt_id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer"
                        onClick={() => viewAttemptDetails(r.attempt_id)}
                      >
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
                            onClick={(e) => {
                              e.stopPropagation()
                              viewAttemptDetails(r.attempt_id)
                            }}
                            className="p-2 hover:bg-white/5 rounded-lg text-[#818CF8] hover:text-white transition-colors"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Attempt Detail Modal */}
      <AnimatePresence>
        {showDetail && selectedAttempt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDetail(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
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
      </AnimatePresence>
    </div>
  )
}
