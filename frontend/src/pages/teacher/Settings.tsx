import { useEffect, useRef, useState } from 'react'
import {
  Building2,
  Camera,
  Check,
  GraduationCap,
  Lock,
  LogOut,
  Save,
  Shield,
  Sliders,
  Trash2,
  User,
} from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../utils/api'
import { clearProfilePhotoCache } from '../../utils/profilePhoto'
import UserAvatar from '../../components/UserAvatar'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

type TabId = 'profile' | 'security' | 'preferences' | 'account'

const inputClass =
  'w-full rounded-xl bg-[#111118] border border-white/10 px-4 py-3 text-sm sm:text-[15px] text-white placeholder-[#64748B] outline-none transition focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 disabled:opacity-60 disabled:cursor-not-allowed'

const cardClass =
  'rounded-2xl border border-[#6366F1]/20 bg-gradient-to-b from-[#6366F1]/[0.07] to-[#6366F1]/[0.02] shadow-[0_10px_30px_-16px_rgba(99,102,241,0.55)] p-5 sm:p-6'

const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2'

export default function Settings() {
  const { user, logout, refreshUser } = useAuth()
  const [activeTab, setActiveTab] = useState<TabId>('profile')

  const [profileForm, setProfileForm] = useState({
    fullName: user?.full_name || '',
    university: user?.university || '',
    department: user?.department || '',
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const [preferences, setPreferences] = useState({
    numMcq: user?.default_num_mcq ?? 5,
    numShort: user?.default_num_short ?? 3,
    numLong: user?.default_num_long ?? 2,
    difficulty: user?.default_difficulty || 'medium',
    timeLimit: user?.default_time_limit ?? 30,
  })
  const [savingPreferences, setSavingPreferences] = useState(false)

  // Fill the forms from the signed-in user once it has loaded from the API.
  // Later refreshes (e.g. after a photo upload) must not discard typed edits.
  const initialized = useRef(false)
  useEffect(() => {
    if (!user || initialized.current) return
    initialized.current = true
    setProfileForm({
      fullName: user.full_name || '',
      university: user.university || '',
      department: user.department || '',
    })
    setPreferences({
      numMcq: user.default_num_mcq ?? 5,
      numShort: user.default_num_short ?? 3,
      numLong: user.default_num_long ?? 2,
      difficulty: user.default_difficulty || 'medium',
      timeLimit: user.default_time_limit ?? 30,
    })
  }, [user])

  const tabs: { id: TabId; label: string; icon: typeof User }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'preferences', label: 'Quiz Preferences', icon: Sliders },
    { id: 'account', label: 'Account', icon: LogOut },
  ]

  // ── Profile photo ──────────────────────────────────────────────────────────
  const handlePhotoSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Reset so selecting the same file again still fires a change event.
    event.target.value = ''
    if (!file) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error('Please choose a JPG, PNG or WEBP image.')
      return
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error('Image must be 5 MB or smaller.')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    setUploadingPhoto(true)
    try {
      await api.post('/auth/profile-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      // Drop the cached blob so the new photo is fetched immediately.
      clearProfilePhotoCache()
      await refreshUser()
      toast.success('Profile photo updated successfully.')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Could not upload the photo. Please try again.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleRemovePhoto = async () => {
    try {
      await api.delete('/auth/profile-picture')
      clearProfilePhotoCache()
      await refreshUser()
      toast.success('Profile photo removed.')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Could not remove the photo.')
    }
  }

  // ── Profile details ────────────────────────────────────────────────────────
  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!profileForm.fullName.trim()) {
      toast.error('Full name cannot be empty.')
      return
    }
    setSavingProfile(true)
    try {
      await api.patch('/auth/me', {
        full_name: profileForm.fullName.trim(),
        university: profileForm.university.trim(),
        department: profileForm.department.trim(),
      })
      await refreshUser()
      toast.success('Profile updated successfully.')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Could not save your profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  // ── Security ───────────────────────────────────────────────────────────────
  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault()
    const { currentPassword, newPassword, confirmPassword } = passwordForm

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields.')
      return
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.')
      return
    }

    setSavingPassword(true)
    try {
      await api.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Password updated successfully.')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Could not update your password.')
    } finally {
      setSavingPassword(false)
    }
  }

  // ── Quiz preferences ───────────────────────────────────────────────────────
  const handleSavePreferences = async (event: React.FormEvent) => {
    event.preventDefault()
    setSavingPreferences(true)
    try {
      await api.patch('/auth/me/quiz-preferences', {
        default_num_mcq: Number(preferences.numMcq),
        default_num_short: Number(preferences.numShort),
        default_num_long: Number(preferences.numLong),
        default_difficulty: preferences.difficulty,
        default_time_limit: Number(preferences.timeLimit),
      })
      await refreshUser()
      toast.success('Quiz preferences saved.')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Could not save your preferences.')
    } finally {
      setSavingPreferences(false)
    }
  }

  const createdDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null

  const roleLabel = user?.role === 'student' ? 'Student' : 'Teacher'

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      {/* Shared Teacher navigation (same sidebar on every Teacher route) */}
      <TeacherSidebar onLogout={logout} />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8 dashboard-content">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">Settings</h1>
                <p className="mt-1 text-sm text-[#64748B]">
                  Manage your profile, security and quiz defaults.
                </p>
              </div>
            </div>

            {/* Settings navigation lives inside the content area, not the sidebar */}
            <div className="mt-6 border-b border-white/10 overflow-x-auto">
              <div className="flex items-center gap-1 min-w-max">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-2 px-3.5 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-200 ${
                        isActive
                          ? 'border-[#6366F1] text-white'
                          : 'border-transparent text-[#64748B] hover:text-[#94A3B8] hover:border-white/20'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* ── Profile ─────────────────────────────────────────────────── */}
            {activeTab === 'profile' && (
              <div className="mt-6 space-y-5 max-w-2xl">
                <section className={cardClass}>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="relative w-fit">
                      <UserAvatar className="w-20 h-20" textClassName="text-2xl" />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                        title="Change photo"
                        className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#6366F1] border-2 border-[#0D0D14] flex items-center justify-center text-white transition hover:bg-[#4F46E5] disabled:opacity-60"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handlePhotoSelected}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-semibold text-white truncate">
                        {user?.full_name || 'Teacher'}
                      </h2>
                      <p className="text-sm text-[#6366F1] font-medium">{roleLabel}</p>
                      <p className="mt-0.5 text-sm text-[#94A3B8] truncate">{user?.email}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingPhoto}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-white transition hover:border-[#6366F1]/60 hover:bg-white/10 disabled:opacity-60"
                        >
                          {uploadingPhoto ? (
                            <>
                              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Camera className="w-4 h-4" />
                              Change Photo
                            </>
                          )}
                        </button>
                        {user?.has_profile_picture && (
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-sm font-medium text-[#94A3B8] transition hover:border-red-500/40 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-[#64748B]">
                        JPG, PNG or WEBP up to 5 MB. Stored on your account.
                      </p>
                    </div>
                  </div>
                </section>

                <section className={cardClass}>
                  <h2 className="text-lg font-semibold text-white">Personal Information</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    These details appear with your quizzes and course material.
                  </p>

                  <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                    <div>
                      <label className={labelClass} htmlFor="full-name">Full Name</label>
                      <input
                        id="full-name"
                        type="text"
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                        className={inputClass}
                        placeholder="Your full name"
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass} htmlFor="university">University</label>
                        <div className="relative">
                          <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                          <input
                            id="university"
                            type="text"
                            value={profileForm.university}
                            onChange={(e) => setProfileForm({ ...profileForm, university: e.target.value })}
                            className={`${inputClass} pl-10`}
                            placeholder="e.g. NED University"
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="department">Department</label>
                        <div className="relative">
                          <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                          <input
                            id="department"
                            type="text"
                            value={profileForm.department}
                            onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                            className={`${inputClass} pl-10`}
                            placeholder="e.g. Computer Science"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
                    >
                      {savingProfile ? (
                        <>
                          <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </form>
                </section>
              </div>
            )}

            {/* ── Security ────────────────────────────────────────────────── */}
            {activeTab === 'security' && (
              <div className="mt-6 space-y-5 max-w-2xl">
                <section className={cardClass}>
                  <h2 className="text-lg font-semibold text-white">Change Password</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Use at least 6 characters. You will stay signed in on this device.
                  </p>

                  <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                    <div>
                      <label className={labelClass} htmlFor="current-password">
                        Current Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                        <input
                          id="current-password"
                          type={showPasswords ? 'text' : 'password'}
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                          className={`${inputClass} pl-10 pr-11`}
                          placeholder="Enter your current password"
                          autoComplete="current-password"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass} htmlFor="new-password">New Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                          <input
                            id="new-password"
                            type={showPasswords ? 'text' : 'password'}
                            value={passwordForm.newPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                            className={`${inputClass} pl-10 pr-11`}
                            placeholder="At least 6 characters"
                            autoComplete="new-password"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="confirm-password">
                          Confirm New Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                          <input
                            id="confirm-password"
                            type={showPasswords ? 'text' : 'password'}
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                            className={`${inputClass} pl-10 pr-11`}
                            placeholder="Repeat the new password"
                            autoComplete="new-password"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-sm text-[#94A3B8] select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showPasswords}
                        onChange={(e) => setShowPasswords(e.target.checked)}
                        className="w-4 h-4 accent-[#6366F1]"
                      />
                      Show passwords
                    </label>

                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
                    >
                      {savingPassword ? (
                        <>
                          <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Shield className="w-4 h-4" />
                          Update Password
                        </>
                      )}
                    </button>
                  </form>
                </section>

                <section className={`${cardClass} flex items-start gap-3`}>
                  <Check className="w-5 h-5 text-[#10B981] mt-0.5 shrink-0" />
                  <p className="text-sm text-[#94A3B8]">
                    Passwords are stored securely hashed. QuizGenius never displays your
                    password after saving.
                  </p>
                </section>
              </div>
            )}

            {/* ── Quiz preferences ────────────────────────────────────────── */}
            {activeTab === 'preferences' && (
              <div className="mt-6 space-y-5 max-w-2xl">
                <section className={cardClass}>
                  <h2 className="text-lg font-semibold text-white">Quiz Defaults</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    These values pre-fill the AI quiz generator. You can still change them
                    for each quiz.
                  </p>

                  <form onSubmit={handleSavePreferences} className="mt-5 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={labelClass} htmlFor="pref-mcq">MCQs</label>
                        <input
                          id="pref-mcq"
                          type="number"
                          min={0}
                          max={50}
                          value={preferences.numMcq}
                          onChange={(e) => setPreferences({ ...preferences, numMcq: Number(e.target.value) })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="pref-short">Short Answer</label>
                        <input
                          id="pref-short"
                          type="number"
                          min={0}
                          max={50}
                          value={preferences.numShort}
                          onChange={(e) => setPreferences({ ...preferences, numShort: Number(e.target.value) })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="pref-long">Long Answer</label>
                        <input
                          id="pref-long"
                          type="number"
                          min={0}
                          max={50}
                          value={preferences.numLong}
                          onChange={(e) => setPreferences({ ...preferences, numLong: Number(e.target.value) })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass} htmlFor="pref-difficulty">Default Difficulty</label>
                        <select
                          id="pref-difficulty"
                          value={preferences.difficulty}
                          onChange={(e) => setPreferences({ ...preferences, difficulty: e.target.value })}
                          className={inputClass}
                        >
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                          <option value="mixed">Mixed</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass} htmlFor="pref-time">Time Limit (minutes)</label>
                        <input
                          id="pref-time"
                          type="number"
                          min={5}
                          max={180}
                          value={preferences.timeLimit}
                          onChange={(e) => setPreferences({ ...preferences, timeLimit: Number(e.target.value) })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingPreferences}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
                    >
                      {savingPreferences ? (
                        <>
                          <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Save Preferences
                        </>
                      )}
                    </button>
                  </form>
                </section>
              </div>
            )}

            {/* ── Account ─────────────────────────────────────────────────── */}
            {activeTab === 'account' && (
              <div className="mt-6 space-y-5 max-w-2xl">
                <section className={cardClass}>
                  <h2 className="text-lg font-semibold text-white">Account</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Details of the account you are signed in with.
                  </p>

                  <dl className="mt-5 divide-y divide-white/5">
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <dt className="text-sm text-[#64748B]">Account Email</dt>
                      <dd className="text-sm font-medium text-white break-all">{user?.email}</dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <dt className="text-sm text-[#64748B]">Role</dt>
                      <dd className="text-sm font-medium text-white">{roleLabel}</dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <dt className="text-sm text-[#64748B]">Member Since</dt>
                      <dd className="text-sm font-medium text-white">{createdDate || '—'}</dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <dt className="text-sm text-[#64748B]">Profile Photo</dt>
                      <dd className="text-sm font-medium text-white">
                        {user?.has_profile_picture ? 'Uploaded' : 'Not uploaded'}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className={cardClass}>
                  <h2 className="text-lg font-semibold text-white">Session</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Sign out of QuizGenius on this device.
                  </p>
                  <button
                    type="button"
                    onClick={logout}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-red-500/40 hover:text-red-400"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </section>
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  )
}