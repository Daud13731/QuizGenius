import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { BookOpen, Check, Copy, Plus, Users, FileText, X } from 'lucide-react'
import { api } from '../../utils/api'

export interface Course {
  id: number
  name: string
  description: string | null
  short_name: string | null
  course_code: string
  teacher_id: number
  created_at: string
  student_count: number
  quiz_count: number
}

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await api.get('/teacher/courses')
      setCourses(response.data.courses || [])
    } catch (error) {
      console.error('Failed to fetch courses:', error)
      setLoadError('Could not load your courses. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { courses, loading, loadError, reload }
}

export function CreateCourseModal({
  isOpen,
  onClose,
  onCreated,
}: {
  isOpen: boolean
  onClose: () => void
  onCreated: (course: Course) => void
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [shortName, setShortName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setName('')
      setDescription('')
      setShortName('')
      setFormError('')
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setFormError('Course name is required.')
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      const response = await api.post('/teacher/courses', {
        name: name.trim(),
        description: description.trim() || null,
        short_name: shortName.trim() || null,
      })
      onCreated(response.data)
      toast.success(`Course created — code ${response.data.course_code}`)
      onClose()
    } catch (error: any) {
      const detail = error.response?.data?.detail
      if (error.response?.status === 401) {
        setFormError('Your session expired. Please sign in again.')
      } else if (error.response?.status === 403) {
        setFormError('Only teachers can create courses.')
      } else {
        setFormError(detail || 'Could not create the course. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full px-4 py-2.5 text-sm bg-[#111118] border border-white/10 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1] transition-colors duration-200'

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
            className="w-full max-w-lg rounded-2xl p-6 md:p-7 max-h-[90vh] overflow-y-auto"
            style={{
              background: 'linear-gradient(180deg, #14141C 0%, #0D0D14 100%)',
              border: '1px solid rgba(99,102,241,0.28)',
              boxShadow: '0 0 60px -16px rgba(99,102,241,0.45), 0 28px 60px -28px rgba(0,0,0,0.95)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Create Course</h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  A unique course code is generated automatically.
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
                  Course Name <span className="text-[#818CF8]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Machine Learning"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Course Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Introduction to machine learning concepts and practical applications."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Course Short Name
                </label>
                <input
                  type="text"
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  placeholder="ML"
                  className={inputClass}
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
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {submitting ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function CourseSection({
  courses,
  loading,
  loadError,
  onCreateCourse,
  showOpenAction = false,
  showCreateAction,
}: {
  courses: Course[]
  loading: boolean
  loadError?: string
  onCreateCourse?: () => void
  showOpenAction?: boolean
  showCreateAction?: boolean
}) {
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const copyCode = async (course: Course) => {
    try {
      await navigator.clipboard.writeText(course.course_code)
      setCopiedId(course.id)
      toast.success(`Copied ${course.course_code}`)
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      toast.error('Could not copy the course code')
    }
  }

  return (
    <section>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">My Courses</h2>
        <p className="text-sm text-[#94A3B8] mt-1">
          Organize your students and quizzes by course.
        </p>
        {showCreateAction !== false && (
          <button
            type="button"
            onClick={onCreateCourse}
            className="mt-5 inline-flex w-full sm:w-auto items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-indigo-500/25"
          >
            <Plus className="w-4 h-4" />
            Create Course
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full"
          />
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-10 text-center">
          <p className="text-sm text-red-300">{loadError}</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-6 py-12 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <p className="mt-4 text-white font-medium">No courses yet</p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Create your first course to start organizing students and quizzes.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course, idx) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.06, 0.3), duration: 0.35 }}
              className="rounded-2xl border border-white/10 bg-[#0D0D14] p-5 flex flex-col hover:border-[#6366F1]/40 transition-colors duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{course.name}</p>
                    {course.short_name && (
                      <p className="text-xs text-[#64748B] truncate">{course.short_name}</p>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => copyCode(course)}
                title="Copy course code"
                className="mt-4 self-start inline-flex items-center gap-2 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-3 py-1.5 text-xs font-semibold text-[#A5B4FC] hover:bg-[#6366F1]/20 transition-colors duration-200"
              >
                {copiedId === course.id ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {course.course_code}
              </button>

              {course.description && (
                <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed line-clamp-2">
                  {course.description}
                </p>
              )}

              <div className="mt-4 flex items-center gap-4 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Students: {course.student_count}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Quizzes: {course.quiz_count}
                </span>
              </div>

              {showOpenAction && (
                <Link
                  to={`/teacher/courses/${course.id}`}
                  className="mt-5 inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 hover:border-white/20 transition-colors duration-200"
                >
                  Manage Course
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}