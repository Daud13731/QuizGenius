import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import { BarChart3, FileText, LayoutDashboard, Settings, Upload, Users, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

export default function Analytics() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [activeTab, setActiveTab] = useState('analytics')
  const { user, logout } = useAuth()
  const location = useLocation()

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/teacher/dashboard' },
    { id: 'upload', label: 'Upload PDF', icon: <Upload className="w-5 h-5" />, path: '/teacher/upload' },
    { id: 'quizzes', label: 'My Quizzes', icon: <FileText className="w-5 h-5" />, path: '/teacher/quizzes' },
    { id: 'results', label: 'Student Results', icon: <Users className="w-5 h-5" />, path: '/teacher/results' },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/teacher/analytics' },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" />, path: '/teacher/settings' },
  ]

  const handleLogout = () => {
    logout()
  }

  useEffect(() => {
    const path = location.pathname.split('/')[2]
    if (path && menuItems.some(item => item.id === path)) {
      setActiveTab(path)
    }
  }, [location.pathname])

  // Analytics data
  const metricData = [
    { label: 'Total Attempts', value: '2,847', icon: <Users className="w-5 h-5" />, color: '#818CF8' },
    { label: 'Avg Score', value: '82.4%', icon: <BarChart3 className="w-5 h-5" />, color: '#10B981' },
    { label: 'Pass Rate', value: '89.7%', icon: <FileText className="w-5 h-5" />, color: '#F59E0B' },
    { label: 'Active Students', value: '342', icon: <Users className="w-5 h-5" />, color: '#EC4899' },
  ]

  const avgScorePerQuiz = [
    { quiz: 'Biology', score: 78 },
    { quiz: 'Chemistry', score: 85 },
    { quiz: 'Physics', score: 72 },
    { quiz: 'Math', score: 88 },
    { quiz: 'History', score: 91 },
  ]

  const difficultyData = [
    { name: 'Easy', value: 45, color: '#10B981' },
    { name: 'Medium', value: 35, color: '#F59E0B' },
    { name: 'Hard', value: 20, color: '#EF4444' },
  ]

  const engagementData = [
    { week: 'Week 1', students: 120 },
    { week: 'Week 2', students: 185 },
    { week: 'Week 3', students: 240 },
    { week: 'Week 4', students: 298 },
    { week: 'Week 5', students: 342 },
    { week: 'Week 6', students: 325 },
  ]

  const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981']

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
                <FileText className="w-6 h-6 text-white" />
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
                <p className="text-sm font-semibold text-white truncate">
                  {user?.full_name || 'Teacher'}
                </p>
                <p className="text-xs text-[#64748B] truncate">Teacher</p>
              </div>
            )}
            <button
              onClick={handleLogout}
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
            <p className="text-[#94A3B8] mt-1">Performance insights and engagement metrics</p>
          </motion.div>

          {/* Metric Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ staggerChildren: 0.1 }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            {metricData.map((metric, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="p-6 rounded-2xl" 
                style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${metric.color}20` }}>
                    <span style={{ color: metric.color }}>{metric.icon}</span>
                  </div>
                  <span className="text-2xl font-bold text-white">{metric.value}</span>
                </div>
                <p className="text-[#94A3B8] text-sm">{metric.label}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            {/* Bar Chart - Average Score per Quiz */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-6 rounded-2xl"
              style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <h2 className="text-xl font-bold text-white mb-6">Average Score per Quiz</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={avgScorePerQuiz} margin={{ top: 20, right: 20, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="quiz" stroke="#64748B" fontSize={12} />
                    <YAxis stroke="#64748B" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111118', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                      labelStyle={{ color: '#F8FAFC' }}
                    />
                    <Bar dataKey="score" fill="#6366F1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Pie Chart - Questions by Difficulty */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="p-6 rounded-2xl"
              style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <h2 className="text-xl font-bold text-white mb-6">Questions by Difficulty</h2>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={difficultyData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="#111118"
                      strokeWidth={2}
                    >
                      {difficultyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111118', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                      labelStyle={{ color: '#F8FAFC' }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      wrapperStyle={{ color: '#94A3B8' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                {difficultyData.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ background: item.color }}></span>
                    <span className="text-sm text-[#94A3B8]">{item.name}: {item.value}%</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Line Chart - Student Engagement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 rounded-2xl"
            style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <h2 className="text-xl font-bold text-white mb-6">Student Engagement Over Time</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementData} margin={{ top: 20, right: 30, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="week" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111118', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                    labelStyle={{ color: '#F8FAFC' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="students"
                    stroke="#6366F1"
                    strokeWidth={3}
                    dot={{ fill: '#6366F1', r: 6, strokeWidth: 2, stroke: '#111118' }}
                    activeDot={{ r: 8, fill: '#8B5CF6', stroke: '#111118', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
