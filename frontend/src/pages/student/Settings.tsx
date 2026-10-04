import { useEffect, useRef, useState, type ElementType } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  Check,
  CreditCard,
  FileText,
  GraduationCap,
  Hash,
  LogOut,
  Lock,
  Mail,
  Save,
  Shield,
  User,
} from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../utils/api'
import DashboardShell from '../../components/dashboard/DashboardShell'
import ProfilePhotoCard from '../../components/settings/ProfilePhotoCard'
import SettingsTabBar, { type SettingsTab } from '../../components/settings/SettingsTabBar'
import {
  settingsCardClass,
  settingsDangerButtonClass,
  settingsInputClass,
  settingsLabelClass,
  settingsPrimaryButtonClass,
  settingsSpinnerClass,
} from '../../components/settings/settingsTheme'
import { studentNavItems } from '../../components/student/StudentSidebar'
import { getPlanById, resolveCurrentPlanId } from '../../config/plans'

type TabId = 'profile' | 'security' | 'account'

/** Students get the account tabs only - quiz defaults are a teacher concept. */
const TABS: SettingsTab<TabId>[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'account', label: 'Account', icon: LogOut },
]

/**
 * Student-facing settings.
 *
 * Same shell, cards, tabs and controls as the Teacher Settings page, without the
 * teacher-only Quiz Preferences tab. Every value shown or saved here comes from
 * the signed-in account: the reads use /auth/me and the writes use endpoints
 * that resolve the user from the bearer token, so no user id is ever sent from
 * the client and only the student's own profile can be changed.
 */
export default function StudentSettings() {
  const { user, logout, refreshUser } = useAuth()
  const [activeTab, setActiveTab] = useState<TabId>('profile')

  const [profileForm, setProfileForm] = useState({
    fullName: user?.full_name || '',
    university: user?.university || '',
    department: user?.department || '',
  })
  const [savingProfile, setSavingProfile] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  // Fill the form once the signed-in user has loaded from the API. Later
  // refreshes (e.g. after a photo upload) must not discard typed edits.
  const initialized = useRef(false)
  useEffect(() => {
    if (!user || initialized.current) return
    initialized.current = true
    setProfileForm({
      fullName: user.full_name || '',
      university: user.university || '',
      department: user.department || '',
    })
  }, [user])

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
      toast.error(
        error.response?.data?.detail || 'Could not update profile. Please try again.'
      )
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
      toast.success('Password changed successfully.')
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Could not update your password. Please try again.'
      )
    } finally {
      setSavingPassword(false)
    }
  }

  const createdDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null

  // Read-only: the backend issues this ID at registration and never accepts it
  // in a profile update, so it is never part of the save payload.
  const studentId = user?.student_id || '—'

  // Plan facts already resolved for this account - no plan is changed here.
  const plan = getPlanById(resolveCurrentPlanId(user))

  const accountDetails: { label: string; value: string; icon: ElementType }[] = [
    { label: 'Account Type', value: 'Student', icon: User },
    { label: 'Student ID', value: studentId, icon: Hash },
    { label: 'Account Email', value: user?.email || '—', icon: Mail },
    {
      label: 'Subscription Plan',
      value: plan.monthlyPrice > 0 ? `${plan.name} · Rs. ${plan.monthlyPrice.toLocaleString()} / month` : plan.name,
      icon: CreditCard,
    },
    {
      label: 'Attempts per month',
      value: `${plan.quizLimit} quiz attempts`,
      icon: FileText,
    },
    { label: 'Member Since', value: createdDate || '—', icon: Building2 },
  ]

  return (
    <DashboardShell items={studentNavItems} roleLabel="Student" fallbackName="Student">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Settings</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage your profile, security and account details.
          </p>
        </div>

        <SettingsTabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

        {/* ── Profile ───────────────────────────────────────────────────── */}
        {activeTab === 'profile' && (
          <div className="mt-6 grid gap-5 lg:grid-cols-3 lg:items-start">
            <ProfilePhotoCard
              className="lg:col-span-1"
              fullName={user?.full_name || 'Student'}
              roleLabel="Student"
              email={user?.email}
              meta={
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#6366F1]/25 bg-[#6366F1]/10 px-2.5 py-1 text-xs font-semibold text-[#A5B4FC]">
                  <Hash className="w-3 h-3" />
                  {studentId}
                </span>
              }
            />

            <section className={`${settingsCardClass} lg:col-span-2`}>
              <h2 className="text-lg font-semibold text-white">Personal Information</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Your name and university details appear with your courses and results.
              </p>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={settingsLabelClass} htmlFor="student-full-name">
                      Full Name
                    </label>
                    <input
                      id="student-full-name"
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, fullName: e.target.value })
                      }
                      className={settingsInputClass}
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                    />
                  </div>

                  {/* Issued by QuizGenius - shown, never editable. */}
                  <div>
                    <label className={settingsLabelClass} htmlFor="student-id">
                      Student ID
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                      <input
                        id="student-id"
                        type="text"
                        value={studentId}
                        readOnly
                        aria-readonly="true"
                        className={`${settingsInputClass} pl-10 cursor-not-allowed bg-[#0D0D14] text-[#94A3B8]`}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={settingsLabelClass} htmlFor="student-university">
                      University
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                      <input
                        id="student-university"
                        type="text"
                        value={profileForm.university}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, university: e.target.value })
                        }
                        className={`${settingsInputClass} pl-10`}
                        placeholder="e.g. NED University"
                      />
                    </div>
                  </div>
                  <div>
                    <label className={settingsLabelClass} htmlFor="student-department">
                      Department
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                      <input
                        id="student-department"
                        type="text"
                        value={profileForm.department}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, department: e.target.value })
                        }
                        className={`${settingsInputClass} pl-10`}
                        placeholder="e.g. Computer Science"
                      />
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#64748B]">
                  Your email and Student ID are managed by QuizGenius and cannot be
                  changed here.
                </p>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className={settingsPrimaryButtonClass}
                >
                  {savingProfile ? (
                    <>
                      <span className={`w-4 h-4 ${settingsSpinnerClass}`} />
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

        {/* ── Security ──────────────────────────────────────────────────── */}
        {activeTab === 'security' && (
          <div className="mt-6 grid gap-5 lg:grid-cols-3 lg:items-start">
            <section className={`${settingsCardClass} lg:col-span-2`}>
              <h2 className="text-lg font-semibold text-white">Change Password</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Use at least 6 characters. You will stay signed in on this device.
              </p>

              <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                <div>
                  <label className={settingsLabelClass} htmlFor="student-current-password">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    <input
                      id="student-current-password"
                      type={showPasswords ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                      }
                      className={`${settingsInputClass} pl-10 pr-11`}
                      placeholder="Enter your current password"
                      autoComplete="current-password"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={settingsLabelClass} htmlFor="student-new-password">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                      <input
                        id="student-new-password"
                        type={showPasswords ? 'text' : 'password'}
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                        }
                        className={`${settingsInputClass} pl-10 pr-11`}
                        placeholder="At least 6 characters"
                        autoComplete="new-password"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className={settingsLabelClass} htmlFor="student-confirm-password">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                      <input
                        id="student-confirm-password"
                        type={showPasswords ? 'text' : 'password'}
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                        }
                        className={`${settingsInputClass} pl-10 pr-11`}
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
                  className={settingsPrimaryButtonClass}
                >
                  {savingPassword ? (
                    <>
                      <span className={`w-4 h-4 ${settingsSpinnerClass}`} />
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

            <section className={`${settingsCardClass} flex items-start gap-3 lg:col-span-1`}>
              <Check className="w-5 h-5 text-[#10B981] mt-0.5 shrink-0" />
              <p className="text-sm text-[#94A3B8]">
                Passwords are stored securely hashed. QuizGenius never displays your
                password after saving.
              </p>
            </section>
          </div>
        )}

        {/* ── Account ───────────────────────────────────────────────────── */}
        {activeTab === 'account' && (
          <div className="mt-6 grid gap-5 lg:grid-cols-3 lg:items-start">
            <section className={`${settingsCardClass} lg:col-span-2`}>
              <h2 className="text-lg font-semibold text-white">Account</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Real details of the student account you are signed in with.
              </p>

              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                {accountDetails.map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-[#111118] px-4 py-3"
                    >
                      <dt className="flex items-center gap-2 text-[#64748B]">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="text-xs font-medium">{item.label}</span>
                      </dt>
                      <dd className="mt-1.5 break-all text-sm font-semibold text-white">
                        {item.value}
                      </dd>
                    </div>
                  )
                })}
              </dl>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Link
                  to="/student/subscription"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#6366F1]/30 bg-[#6366F1]/10 px-4 py-2.5 text-sm font-semibold text-[#A5B4FC] transition hover:bg-[#6366F1]/20 hover:text-white"
                >
                  <CreditCard className="w-4 h-4" />
                  Manage Subscription
                </Link>
                <Link
                  to="/student/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#94A3B8] transition hover:text-white"
                >
                  Back to Dashboard
                </Link>
              </div>
            </section>

            <section className={`${settingsCardClass} lg:col-span-1`}>
              <h2 className="text-lg font-semibold text-white">Session</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Sign out of QuizGenius on this device.
              </p>
              <p className="mt-4 text-sm text-[#94A3B8]">
                Profile photo:{' '}
                <span className="font-semibold text-white">
                  {user?.has_profile_picture ? 'Uploaded' : 'Not uploaded'}
                </span>
              </p>
              <button
                type="button"
                onClick={logout}
                className={`${settingsDangerButtonClass} mt-4`}
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            </section>
          </div>
        )}
      </motion.div>
    </DashboardShell>
  )
}