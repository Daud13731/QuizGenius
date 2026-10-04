import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { BookOpen, Copy, ExternalLink, FileText, Plus, Search, Users, X } from 'lucide-react'
import { api } from '../../utils/api'
import DashboardShell from '../../components/dashboard/DashboardShell'
import { DashboardSectionLoading } from '../../components/dashboard/DashboardEmptyState'
import { studentNavItems } from '../../components/student/StudentSidebar'

export interface StudentCourse {
  id: number
  name: string
  description: string | null
  short_name: string | null
  course_code: string
  teacher_id: number
  teacher_name: string | null
  created_at: string
  quiz_count: number
  student_count: number
}

const inputClass =
  'w-full px-4 py-2.5 text-sm bg-[#111118] border border-white/10 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1]/50 transition-colors duration-200 font-mono uppercase tracking-wider text-center'

function JoinCourseModal({
  isOpen,
  onClose,
  onJoined,
}: {
  isOpen: boolean
  onClose: () => void
  onJoined: (course: StudentCourse) => void
}) {
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) {
      setCode('')
      setFormError('')
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError('')
    try {
      const response = await api.post('/student/courses/join', {
        course_code: code,
      })
      onJoined(response.data)
      toast.success('Course joined successfully.')
      onClose()
    } catch (error: any) {
      const detail = error.response?.data?.detail
      const status = error.response?.status
      if (status === 409) {
        setFormError(detail || 'You are already enrolled in this course.')
      } else if (status === 404) {
        setFormError(detail || 'Course not found. Check the course code and try again.')
      } else if (status === 401) {
        setFormError('Your session expired. Please sign in again.')
      } else {
        setFormError(detail || 'Could not join the course. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl p-6 md:p-7"
            style={{
              background: 'linear-gradient(180deg, #14141C 0%, #0D0D14 100%)',
              border: '1px solid rgba(99,102,241,0.28)',
              boxShadow:
                '0 0 60px -16px rgba(99,102,241,0.45), 0 28px 60px -28px rgba(0,0,0,0.95)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Join a Course</h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Enter the course code your teacher shared with you.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-2 -mt-1 -mr-1 rounded-lg text-[#64748B] hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Course Code
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="QG-XXXXX"
                  maxLength={16}
                  className={inputClass}
                  autoFocus
                />
              </div>

              {formError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-sm font-medium rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !code.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 transition-all duration-200 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Search className="w-4 h-4" />
                  {submitting ? 'Joining...' : 'Join Course'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function StudentCourses() {
  const [courses, setCourses] = useState<StudentCourse[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [showJoinModal, setShowJoinModal] = useState(false)

  const loadCourses = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await api.get('/student/courses')
      setCourses(response.data.courses || [])
    } catch (error: any) {
      console.error('Failed to fetch courses:', error)
      setLoadError('Could not load your courses. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCourses()
  }, [loadCourses])

  const handleJoined = (course: StudentCourse) => {
    setCourses((prev) => [course, ...prev])
  }

  return (
    <DashboardShell items={studentNavItems} roleLabel="Student" fallbackName="Student">
      <div className="max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white">My Courses</h1>
          <p className="text-[#94A3B8] mt-1">
            Courses you have joined.
          </p>
        </motion.div>

        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowJoinModal(true)}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-indigo-500/25"
          >
            <Plus className="w-4 h-4" />
            Join Course
          </button>
        </div>

        {loading ? (
          <DashboardSectionLoading label="Loading your courses…" />
        ) : loadError ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-10 text-center">
            <p className="text-sm text-red-300">{loadError}</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] px-6 py-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <p className="mt-4 text-white font-medium">You haven't joined any courses yet.</p>
            <p className="mt-1 text-sm text-[#94A3B8] max-w-sm mx-auto">
              Enter a course code provided by your teacher to get started.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {courses.map((course, idx) => {
              const copyCode = async () => {
                try {
                  await navigator.clipboard.writeText(course.course_code)
                  toast.success(`Copied ${course.course_code}`)
                } catch {
                  toast.error('Could not copy the course code')
                }
              }

              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.06, 0.3), duration: 0.35 }}
                  className="rounded-2xl border border-[#6366F1]/10 bg-[#0D0D14] p-5 flex flex-col hover:border-[#6366F1]/50 hover:shadow-[0_0_12px_rgba(99,102,245,0.2)] transition-colors duration-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {course.name}
                        </p>
                        {course.short_name && (
                          <p className="text-xs text-[#64748B] truncate">{course.short_name}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={copyCode}
                    title="Copy course code"
                    className="mt-4 self-start inline-flex items-center gap-2 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-3 py-1.5 text-xs font-semibold text-[#A5B4FC] hover:bg-[#6366F1]/20 transition-colors duration-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {course.course_code}
                  </button>

                  {course.description && (
                    <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                  )}

                  {course.teacher_name && (
                    <p className="mt-2 text-xs text-[#64748B]">
                      Teacher: {course.teacher_name}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-4 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      Quizzes: {course.quiz_count}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      Enrolled: {course.student_count}
                    </span>
                  </div>

                  <Link
                    to={`/student/courses/${course.id}`}
                    className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 hover:border-white/20 transition-colors duration-200"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Course
                  </Link>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      <JoinCourseModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoined={handleJoined}
      />
    </DashboardShell>
  )
}
