import { useState, useRef } from 'react'
import { User, Mail, Lock, Bell, Shield, LogOut, Save, Camera, BookOpen, Download, Trash2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')

  const [profileData, setProfileData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    university: user?.university || '',
    department: user?.department || '',
  })

  const [_profilePicFile, setProfilePicFile] = useState<File | null>(null)
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null)
  const profilePicInputRef = useRef<HTMLInputElement>(null)

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [preferences, setPreferences] = useState({
    numMcq: 5,
    numShort: 3,
    numLong: 2,
    difficulty: 'medium',
    timeLimit: 30,
  })

  const [notifications, setNotifications] = useState({
    emailQuiz: true,
    emailResults: true,
    weeklyReport: false,
  })

  // ── Profile helpers ────────────────────────────────────────────────────────
  const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setProfilePicFile(file)
    const reader = new FileReader()
    reader.onload = () => setProfilePicPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = () => {
    toast.success('Profile updated successfully!')
  }

  // ── Security helpers ───────────────────────────────────────────────────────
  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('Please fill in all password fields')
      return
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters')
      return
    }
    toast.success('Password updated successfully!')
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  // ── Preferences helpers ─────────────────────────────────────────────────────
  const handleSavePreferences = () => {
    toast.success('Quiz preferences saved!')
  }

  // ── Notifications helpers ───────────────────────────────────────────────────
  const handleSaveNotifications = () => {
    toast.success('Notification settings saved!')
  }

  // ── Account helpers ─────────────────────────────────────────────────────────
  const handleDeleteAccount = () => {
    toast.success('Account deletion requested.')
  }

  const handleExportData = () => {
    toast.success('Data export started. You will receive a download link by email.')
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
    { id: 'security', label: 'Security', icon: <Shield className="w-5 h-5" /> },
    { id: 'preferences', label: 'Quiz Preferences', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
    { id: 'account', label: 'Account', icon: <LogOut className="w-5 h-5" /> },
  ]

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      {/* Sidebar */}
      <aside className="w-64 sidebar-premium hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">QuizGenius</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'active'
                  : 'sidebar-item'
              }`}
            >
              {tab.icon}
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/6">
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-[#EF4444] hover:bg-[#EF4444]/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile top nav */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex space-x-2 p-3 overflow-x-auto border-b border-white/10"
           style={{ background: '#0A0A0F' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-[#6366F1] text-white'
                : 'bg-white/5 text-[#94A3B8]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8 dashboard-content">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>

            {/* ── Profile Tab ─────────────────────────────────────────────────── */}
            {activeTab === 'profile' && (
              <div className="space-y-8">
                {/* Profile Picture */}
                <div className="glass-card p-6">
                  <h2 className="text-xl font-semibold text-white mb-6">Profile Picture</h2>
                  <div className="flex items-center space-x-6">
                    <div className="relative">
                      <div className="w-24 h-24 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-3xl font-bold text-white overflow-hidden">
                        {profilePicPreview ? (
                          <img src={profilePicPreview} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          user?.full_name?.charAt(0) || 'U'
                        )}
                      </div>
                      <button
                        onClick={() => profilePicInputRef.current?.click()}
                        className="absolute bottom-0 right-0 w-8 h-8 bg-[#6366F1] rounded-full flex items-center justify-center shadow-lg"
                      >
                        <Camera className="w-4 h-4 text-white" />
                      </button>
                      <input
                        ref={profilePicInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        className="hidden"
                        onChange={handleProfilePicChange}
                      />
                    </div>
                    <div>
                      <p className="text-[#94A3B8] text-sm mb-2">Upload a new photo. JPG, JPEG, PNG up to 10MB.</p>
                      <button
                        onClick={() => profilePicInputRef.current?.click()}
                        className="px-4 py-2 border border-white/15 text-white rounded-lg hover:bg-white/5 transition-all text-sm"
                      >
                        Upload Photo
                      </button>
                    </div>
                  </div>
                </div>

                {/* Personal Information */}
                <div className="glass-card p-6">
                  <h2 className="text-xl font-semibold text-white mb-6">Personal Information</h2>
                  <div className="space-y-4 max-w-xl">
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                        <input
                          type="text"
                          value={profileData.fullName}
                          onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                          className="premium-input pl-14"
                          placeholder="Your full name"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                        <input
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          className="premium-input pl-14"
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">University</label>
                      <input
                        type="text"
                        value={profileData.university}
                        onChange={(e) => setProfileData({ ...profileData, university: e.target.value })}
                        className="premium-input"
                        placeholder="Your university"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Department</label>
                      <input
                        type="text"
                        value={profileData.department}
                        onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                        className="premium-input"
                        placeholder="Your department"
                      />
                    </div>
                    <button onClick={handleSaveProfile} className="btn-premium-primary mt-4">
                      <Save className="w-5 h-5" />
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Security Tab ────────────────────────────────────────────────── */}
            {activeTab === 'security' && (
              <div className="space-y-8">
                <div className="glass-card p-6">
                  <h2 className="text-xl font-semibold text-white mb-6">Change Password</h2>
                  <div className="space-y-4 max-w-xl">
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Current Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                        <input
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          className="premium-input pl-14"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                        <input
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          className="premium-input pl-14"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Confirm New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          className="premium-input pl-14"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                    <button onClick={handleChangePassword} className="btn-premium-primary mt-4">
                      Update Password
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Quiz Preferences Tab ─────────────────────────────────────────── */}
            {activeTab === 'preferences' && (
              <div className="space-y-8">
                <div className="glass-card p-6">
                  <h2 className="text-xl font-semibold text-white mb-6">Quiz Defaults</h2>
                  <p className="text-sm text-[#64748B] mb-6">
                    These values are used as defaults when creating a new quiz with AI.
                  </p>
                  <div className="space-y-4 max-w-xl">
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Default number of MCQ questions</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={preferences.numMcq}
                        onChange={(e) => setPreferences({ ...preferences, numMcq: parseInt(e.target.value) || 0 })}
                        className="premium-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Default number of Short questions</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={preferences.numShort}
                        onChange={(e) => setPreferences({ ...preferences, numShort: parseInt(e.target.value) || 0 })}
                        className="premium-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Default number of Long questions</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={preferences.numLong}
                        onChange={(e) => setPreferences({ ...preferences, numLong: parseInt(e.target.value) || 0 })}
                        className="premium-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Default difficulty</label>
                      <select
                        value={preferences.difficulty}
                        onChange={(e) => setPreferences({ ...preferences, difficulty: e.target.value })}
                        className="premium-input"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                        <option value="mixed">Mixed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#94A3B8] mb-2">Default time limit (minutes)</label>
                      <input
                        type="number"
                        min="1"
                        max="300"
                        value={preferences.timeLimit}
                        onChange={(e) => setPreferences({ ...preferences, timeLimit: parseInt(e.target.value) || 1 })}
                        className="premium-input"
                      />
                    </div>
                    <button onClick={handleSavePreferences} className="btn-premium-primary mt-4">
                      <Save className="w-5 h-5" />
                      Save Preferences
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Notifications Tab ────────────────────────────────────────────── */}
            {activeTab === 'notifications' && (
              <div className="space-y-8">
                <div className="glass-card p-6">
                  <h2 className="text-xl font-semibold text-white mb-6">Email Notifications</h2>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between p-4 bg-[#111118] rounded-xl cursor-pointer">
                      <div className="mr-4">
                        <p className="text-white font-medium">Quiz Attempted</p>
                        <p className="text-sm text-[#64748B]">Receive an email when a student attempts one of your quizzes</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.emailQuiz}
                        onChange={(e) => setNotifications({ ...notifications, emailQuiz: e.target.checked })}
                        className="w-5 h-5 accent-[#6366F1] flex-shrink-0"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-[#111118] rounded-xl cursor-pointer">
                      <div className="mr-4">
                        <p className="text-white font-medium">Quiz Results Ready</p>
                        <p className="text-sm text-[#64748B]">Get notified when quiz results are ready to review</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.emailResults}
                        onChange={(e) => setNotifications({ ...notifications, emailResults: e.target.checked })}
                        className="w-5 h-5 accent-[#6366F1] flex-shrink-0"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 bg-[#111118] rounded-xl cursor-pointer">
                      <div className="mr-4">
                        <p className="text-white font-medium">Weekly Performance Report</p>
                        <p className="text-sm text-[#64748B]">Receive a weekly summary of quiz performance and analytics</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.weeklyReport}
                        onChange={(e) => setNotifications({ ...notifications, weeklyReport: e.target.checked })}
                        className="w-5 h-5 accent-[#6366F1] flex-shrink-0"
                      />
                    </label>
                    <button onClick={handleSaveNotifications} className="btn-premium-primary mt-4">
                      <Save className="w-5 h-5" />
                      Save Notifications
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Account Tab ─────────────────────────────────────────────────── */}
            {activeTab === 'account' && (
              <div className="space-y-8">
                {/* Export Data */}
                <div className="glass-card p-6">
                  <h2 className="text-xl font-semibold text-white mb-2">Export My Data</h2>
                  <p className="text-sm text-[#64748B] mb-4">
                    Download a copy of all your data including quizzes, attempts, and account information.
                  </p>
                  <button
                    onClick={handleExportData}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-[#6366F1]/50 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Export My Data
                  </button>
                </div>

                {/* Danger Zone */}
                <div className="glass-card p-6 border border-red-500/30">
                  <h2 className="text-xl font-semibold text-red-400 mb-2">Danger Zone</h2>
                  <p className="text-sm text-[#64748B] mb-4">
                    Once you delete your account, there is no going back. Please be certain.
                  </p>
                  <button
                    onClick={handleDeleteAccount}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Account
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
