import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  UserCheck,
  TrendingUp,
  ClipboardList,
  Search,
  SortAsc,
  GraduationCap,
  ChevronDown,
  SearchX,
} from 'lucide-react'
import { api } from '../../utils/api'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'

export default function Students() {
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('name')

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true)
      try {
        const response = await api.get('/teacher/students')
        setStudents(response.data.students || [])
      } catch (error) {
        console.error('Failed to fetch students:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStudents()
  }, [])

  const filteredStudents = students
    .filter(s => {
      const q = searchQuery.toLowerCase()
      return !q ||
        s.full_name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.student_id.toLowerCase().includes(q)
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'quizzes':
          return b.total_quizzes_attempted - a.total_quizzes_attempted
        case 'performance':
          return b.average_performance - a.average_performance
        case 'recent':
          return b.id - a.id
        default:
          return a.full_name.localeCompare(b.full_name)
      }
    })

  const avgPerfColor = (val: number) => {
    if (val >= 70) return 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25'
    if (val >= 50) return 'text-amber-400 bg-amber-500/15 border-amber-500/25'
    return 'text-red-400 bg-red-500/15 border-red-500/25'
  }

  const perfBarColor = (val: number) => {
    if (val >= 70) return 'bg-emerald-500'
    if (val >= 50) return 'bg-amber-500'
    return 'bg-red-500'
  }

  // Derived from the already loaded student list - no extra requests
  const quizParticipants = students.filter(s => s.total_quizzes_attempted > 0).length
  const totalAttempts = students.reduce((sum, s) => sum + (s.total_quizzes_attempted || 0), 0)
  const participantScores = students
    .filter(s => s.total_quizzes_attempted > 0)
    .reduce((sum, s) => sum + (s.average_performance || 0), 0)
  const avgPerformance = quizParticipants > 0
    ? Math.round((participantScores / quizParticipants) * 10) / 10
    : 0

  const summaryCards = [
    { icon: <Users className="w-4 h-4" />, label: 'Total Students', value: students.length },
    { icon: <UserCheck className="w-4 h-4" />, label: 'Quiz Participants', value: quizParticipants },
    { icon: <TrendingUp className="w-4 h-4" />, label: 'Avg Performance', value: `${avgPerformance}%`, hint: 'across participants' },
    { icon: <ClipboardList className="w-4 h-4" />, label: 'Total Quiz Attempts', value: totalAttempts },
  ]

  const hasStudents = students.length > 0

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0 p-4 md:px-4 md:py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {/* Page header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white leading-tight">Students</h1>
              <p className="text-sm text-[#94A3B8]">Manage and track all your students</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
              <input
                type="text"
                placeholder="Search students by name, email or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-72 pl-10 pr-4 py-2.5 text-sm bg-[#111118] border border-white/10 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all duration-200"
              />
            </div>
            <div className="relative flex-shrink-0">
              <SortAsc className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none pl-10 pr-9 py-2.5 text-sm bg-[#111118] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/20 transition-all duration-200 cursor-pointer"
              >
                <option value="name">Sort by Name</option>
                <option value="quizzes">Sort by Quizzes</option>
                <option value="performance">Sort by Performance</option>
                <option value="recent">Sort by Recently Added</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full"
            />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-6 py-16 text-center">
            {hasStudents ? (
              <SearchX className="w-10 h-10 text-[#64748B] mx-auto mb-4" />
            ) : (
              <Users className="w-10 h-10 text-[#64748B] mx-auto mb-4" />
            )}
            <p className="text-white font-medium mb-1">
              {hasStudents ? 'No students match your search' : 'No students found'}
            </p>
            <p className="text-sm text-[#64748B]">
              {hasStudents
                ? 'Try a different name, email or student ID.'
                : 'Students will appear here once they join your quizzes.'}
            </p>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
              {summaryCards.map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl border border-white/10 bg-[#0D0D14] px-4 py-3.5"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-[#818CF8] flex-shrink-0">
                      {card.icon}
                    </div>
                    <p className="text-xs text-[#64748B] truncate">{card.label}</p>
                  </div>
                  <p className="mt-2.5 text-xl font-bold text-white leading-none">{card.value}</p>
                  {card.hint && <p className="mt-1.5 text-[11px] text-[#64748B]/70">{card.hint}</p>}
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="rounded-2xl border border-white/10 bg-[#0D0D14] overflow-x-auto lg:overflow-x-visible">
              <table className="w-full min-w-[840px] text-left">
                <thead>
                  <tr>
                    <th className="py-3.5 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[132px]">
                      Student ID
                    </th>
                    <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10">
                      Student Name
                    </th>
                    <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10">
                      Email
                    </th>
                    <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 text-center w-[150px]">
                      Quizzes Attempted
                    </th>
                    <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[210px]">
                      Average Performance
                    </th>
                    <th className="py-3.5 pl-4 pr-6 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 text-right w-[120px]">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => (
                    <tr
                      key={s.id}
                      className="border-b border-white/5 hover:bg-white/[0.03] transition-colors duration-150"
                    >
                      <td className="py-4 pl-6 pr-4 align-middle">
                        <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-2.5 py-1 text-xs font-semibold tracking-wide text-[#A5B4FC]">
                          {s.student_id}
                        </span>
                      </td>
                      <td className="py-4 px-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                            {s.full_name.charAt(0).toUpperCase()}
                          </div>
                          <p className="text-sm font-semibold text-white truncate">{s.full_name}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4 align-middle">
                        <p
                          title={s.email}
                          className="text-sm text-[#94A3B8] truncate max-w-[240px]"
                        >
                          {s.email}
                        </p>
                      </td>
                      <td className="py-4 px-4 align-middle text-center">
                        <span className="inline-flex min-w-[2rem] justify-center items-center rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-sm font-semibold text-[#E2E8F0]">
                          {s.total_quizzes_attempted}
                        </span>
                      </td>
                      <td className="py-4 px-4 align-middle">
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-bold px-2.5 py-1 rounded-lg border whitespace-nowrap ${avgPerfColor(s.average_performance)}`}>
                            {s.average_performance}%
                          </span>
                          <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden flex-shrink-0">
                            <div
                              className={`h-full rounded-full ${perfBarColor(s.average_performance)}`}
                              style={{ width: `${Math.min(s.average_performance, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pl-4 pr-6 align-middle text-right">
                        <span className="text-sm text-[#64748B] whitespace-nowrap">{s.created_at}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-[#64748B]">
              Showing {filteredStudents.length} of {students.length} students
            </p>
          </>
        )}
      </motion.div>
      </main>
    </div>
  )
}