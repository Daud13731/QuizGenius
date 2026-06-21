import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Search, SortAsc, GraduationCap } from 'lucide-react'
import { api } from '../../utils/api'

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

  return (
    <div className="min-h-screen p-4 md:p-8" style={{ background: '#0A0A0F' }}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Students</h1>
              <p className="text-sm text-[#94A3B8]">Manage and track all your students</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                placeholder="Search name, email, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2.5 text-sm bg-[#111118] border border-white/8 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1] w-64"
              />
            </div>
            <div className="relative">
              <SortAsc className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-9 pr-8 py-2.5 text-sm bg-[#111118] border border-white/8 rounded-xl text-white focus:outline-none focus:border-[#6366F1] appearance-none"
              >
                <option value="name">Sort by Name</option>
                <option value="quizzes">Sort by Quizzes</option>
                <option value="performance">Sort by Performance</option>
                <option value="recent">Sort by Recently Added</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-4 border-[#6366F1] border-t-transparent rounded-full"
            />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Users className="w-12 h-12 text-[#64748B] mx-auto mb-4" />
            <p className="text-[#94A3B8]">No students found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto glass-card">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="pb-4 px-6 text-sm font-semibold text-[#94A3B8]">Student ID</th>
                  <th className="pb-4 px-6 text-sm font-semibold text-[#94A3B8]">Student Name</th>
                  <th className="pb-4 px-6 text-sm font-semibold text-[#94A3B8]">Email</th>
                  <th className="pb-4 px-6 text-sm font-semibold text-[#94A3B8] text-center">Quizzes Attempted</th>
                  <th className="pb-4 px-6 text-sm font-semibold text-[#94A3B8]">Average Performance</th>
                  <th className="pb-4 px-6 text-sm font-semibold text-[#94A3B8]">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <motion.tr
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-4 px-6">
                      <span className="inline-block px-3 py-1.5 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/25 text-[#818CF8] text-xs font-bold tracking-wide">
                        {s.student_id}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-[#10B981] to-[#059669] rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                          {s.full_name.charAt(0).toUpperCase()}
                        </div>
                        <p className="text-sm font-medium text-white">{s.full_name}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-[#94A3B8]">{s.email}</td>
                    <td className="py-4 px-6 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#111118] border border-white/8 text-sm text-white font-semibold">
                        {s.total_quizzes_attempted}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <span className={`text-sm font-bold px-2.5 py-1 rounded-lg border ${avgPerfColor(s.average_performance)}`}>
                          {s.average_performance}%
                        </span>
                        <div className="w-24 h-2 bg-[#1E293B] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              s.average_performance >= 70 ? 'bg-[#10B981]' :
                              s.average_performance >= 50 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                            }`}
                            style={{ width: `${Math.min(s.average_performance, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-[#64748B]">{s.created_at}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
