import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  BookOpen,
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
  BarChart3,
  X,
} from 'lucide-react'
import { api } from '../../utils/api'
import QuizGenerator from '../../components/teacher/QuizGenerator'
import TeacherSidebar from '../../components/teacher/TeacherSidebar'

interface Course {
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

interface EnrolledStudent {
  enrollment_id: number
  course_id: number
  student_id: string
  full_name: string
  email: string
  university: string | null
  department: string | null
  joined_at: string
}

interface StudentPreview {
  student_id: string
  full_name: string
  email: string
  already_enrolled: boolean
}

interface CourseQuiz {
  id: number
  title: string
  subject: string | null
  course_id: number | null
  question_count: number
  created_at: string
  is_published: boolean
}

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'students', label: 'Students' },
  { id: 'quizzes', label: 'Quizzes' },
] as const

type TabId = (typeof tabs)[number]['id']

const inputClass =
  'w-full px-4 py-2.5 text-sm bg-[#111118] border border-white/10 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1] transition-colors duration-200'

function AddStudentModal({
  isOpen,
  courseId,
  onClose,
  onEnrolled,
}: {
  isOpen: boolean
  courseId: number
  onClose: () => void
  onEnrolled: (student: EnrolledStudent) => void
}) {
  const [studentId, setStudentId] = useState('')
  const [preview, setPreview] = useState<StudentPreview | null>(null)
  const [finding, setFinding] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setStudentId('')
      setPreview(null)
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

  const handleFind = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentId.trim()) {
      setFormError('Enter a student ID to search.')
      return
    }

    setFinding(true)
    setFormError('')
    setPreview(null)
    try {
      const response = await api.get(`/teacher/courses/${courseId}/students/lookup`, {
        params: { student_id: studentId.trim() },
      })
      setPreview(response.data)
    } catch (error: any) {
      const detail = error.response?.data?.detail
      if (error.response?.status === 404) {
        setFormError('Course not found')
      } else {
        setFormError(detail || 'Could not look up that student. Please try again.')
      }
      setPreview(null)
    } finally {
      setFinding(false)
    }
  }

  const handleEnroll = async () => {
    if (!preview) return

    setEnrolling(true)
    setFormError('')
    try {
      const response = await api.post(`/teacher/courses/${courseId}/students`, {
        student_id: preview.student_id,
      })
      onEnrolled(response.data)
      toast.success('Student added to course successfully.')
      onClose()
    } catch (error: any) {
      const detail = error.response?.data?.detail
      if (error.response?.status === 404) {
        setFormError('Course not found')
      } else {
        setFormError(detail || 'Could not add the student. Please try again.')
      }
    } finally {
      setEnrolling(false)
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
            className="w-full max-w-md rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
            style={{
              background: 'linear-gradient(180deg, #14141C 0%, #0D0D14 100%)',
              border: '1px solid rgba(99,102,241,0.28)',
              boxShadow: '0 0 60px -16px rgba(99,102,241,0.45), 0 28px 60px -28px rgba(0,0,0,0.95)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Add Student</h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Search a registered student by their student ID.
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

            <form onSubmit={handleFind} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Student ID <span className="text-[#818CF8]">*</span>
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => {
                    setStudentId(e.target.value)
                    setPreview(null)
                    setFormError('')
                  }}
                  placeholder="STU-4418"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={finding}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Search className="w-4 h-4" />
                {finding ? 'Searching...' : 'Find Student'}
              </button>

              {formError && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {formError}
                </p>
              )}

              {preview && (
                <div className="rounded-xl border border-[#6366F1]/25 bg-[#6366F1]/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A5B4FC]">
                    Student found
                  </p>
                  <dl className="mt-3 space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-sm text-[#64748B]">Name</dt>
                      <dd className="text-sm font-semibold text-white text-right truncate">
                        {preview.full_name}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-sm text-[#64748B]">Student ID</dt>
                      <dd className="text-sm font-semibold text-[#A5B4FC]">{preview.student_id}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-sm text-[#64748B]">Email</dt>
                      <dd className="text-sm text-[#E2E8F0] text-right truncate">{preview.email}</dd>
                    </div>
                  </dl>

                  {preview.already_enrolled ? (
                    <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                      This student is already enrolled in this course.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 transition-all duration-200 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <UserPlus className="w-4 h-4" />
                      {enrolling ? 'Adding...' : 'Add to Course'}
                    </button>
                  )}
                </div>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function RemoveStudentModal({
  student,
  onClose,
  onConfirm,
  removing,
}: {
  student: EnrolledStudent | null
  onClose: () => void
  onConfirm: () => void
  removing: boolean
}) {
  return (
    <AnimatePresence>
      {student && (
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
            className="w-full max-w-md rounded-2xl p-6"
            style={{
              background: 'linear-gradient(180deg, #14141C 0%, #0D0D14 100%)',
              border: '1px solid rgba(99,102,241,0.28)',
              boxShadow: '0 0 60px -16px rgba(99,102,241,0.45), 0 28px 60px -28px rgba(0,0,0,0.95)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Remove student</h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Only the course enrollment is removed. The student account and results stay intact.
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

            <div className="mt-5 rounded-xl border border-white/10 bg-[#111118] px-4 py-3">
              <p className="text-sm font-semibold text-white">{student.full_name}</p>
              <p className="text-xs text-[#64748B] mt-0.5">
                {student.student_id} · {student.email}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={removing}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-red-500/90 hover:bg-red-500 text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                {removing ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function CreateQuizModal({
  isOpen,
  courseId,
  courseName,
  courseCode,
  onClose,
  onQuizCreated,
}: {
  isOpen: boolean
  courseId: number
  courseName: string
  courseCode: string
  onClose: () => void
  onQuizCreated: (quizId: number) => void
}) {
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto px-4 pt-[104px] pb-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl p-5 md:p-7 mt-0 mb-8"
            style={{
              background: 'linear-gradient(180deg, #14141C 0%, #0A0A0F 100%)',
              border: '1px solid rgba(99,102,241,0.28)',
              boxShadow: '0 0 60px -16px rgba(99,102,241,0.45), 0 28px 60px -28px rgba(0,0,0,0.95)',
            }}
          >
            <div className="flex items-start justify-between gap-4 mb-1">
              <div>
                <h2 className="text-xl font-bold text-white">Create Quiz</h2>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Upload your material and generate a quiz for this course.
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

            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-2.5 py-1 text-xs font-semibold text-[#A5B4FC]">
                {courseName}
              </span>
              <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-xs font-semibold text-[#94A3B8]">
                Course Code: {courseCode}
              </span>
            </div>

            <QuizGenerator courseId={courseId} courseName={courseName} onQuizCreated={onQuizCreated} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function TeacherCourseDetail() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // Allows deep links such as /teacher/courses/12?tab=quizzes from My Quizzes.
  const requestedTab = searchParams.get('tab') as TabId | null
  const initialTab: TabId = requestedTab && tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : 'overview'

  const [activeTab, setActiveTab] = useState<TabId>(initialTab)
  const [course, setCourse] = useState<Course | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [courseError, setCourseError] = useState('')
  const [copied, setCopied] = useState(false)

  const [students, setStudents] = useState<EnrolledStudent[]>([])
  const [studentsLoading, setStudentsLoading] = useState(true)
  const [studentsError, setStudentsError] = useState('')

  const [showAddStudent, setShowAddStudent] = useState(false)
  const [pendingRemoval, setPendingRemoval] = useState<EnrolledStudent | null>(null)
  const [removing, setRemoving] = useState(false)

  const [quizzes, setQuizzes] = useState<CourseQuiz[]>([])
  const [quizzesLoading, setQuizzesLoading] = useState(true)
  const [quizzesError, setQuizzesError] = useState('')
  const [showCreateQuiz, setShowCreateQuiz] = useState(false)
  const [publishingQuizId, setPublishingQuizId] = useState<number | null>(null)

  const numericCourseId = Number(courseId)

  const loadCourse = useCallback(async () => {
    if (!Number.isFinite(numericCourseId)) return
    setCourseLoading(true)
    setCourseError('')
    try {
      const response = await api.get(`/teacher/courses/${numericCourseId}`)
      setCourse(response.data)
    } catch (error: any) {
      setCourse(null)
      if (error.response?.status === 404) {
        setCourseError('Course not found. It may belong to another teacher.')
      } else if (error.response?.status === 403) {
        setCourseError('Only teachers can open courses.')
      } else {
        setCourseError('Could not load this course. Please try again.')
      }
    } finally {
      setCourseLoading(false)
    }
  }, [numericCourseId])

  const loadStudents = useCallback(async () => {
    if (!Number.isFinite(numericCourseId)) return
    setStudentsLoading(true)
    setStudentsError('')
    try {
      const response = await api.get(`/teacher/courses/${numericCourseId}/students`)
      setStudents(response.data.students || [])
    } catch (error: any) {
      setStudents([])
      if (error.response?.status === 404) {
        setStudentsError('Course not found. It may belong to another teacher.')
      } else {
        setStudentsError('Could not load the enrolled students. Please try again.')
      }
    } finally {
      setStudentsLoading(false)
    }
  }, [numericCourseId])

  const loadQuizzes = useCallback(async () => {
    if (!Number.isFinite(numericCourseId)) return
    setQuizzesLoading(true)
    setQuizzesError('')
    try {
      const response = await api.get(`/teacher/courses/${numericCourseId}/quizzes`)
      setQuizzes(response.data.quizzes || [])
    } catch (error: any) {
      setQuizzes([])
      if (error.response?.status === 404) {
        setQuizzesError('Course not found. It may belong to another teacher.')
      } else {
        setQuizzesError('Could not load the course quizzes. Please try again.')
      }
    } finally {
      setQuizzesLoading(false)
    }
  }, [numericCourseId])

  useEffect(() => {
    loadCourse()
  }, [loadCourse])

  useEffect(() => {
    loadStudents()
  }, [loadStudents])

  useEffect(() => {
    loadQuizzes()
  }, [loadQuizzes])

  const copyCourseCode = async () => {
    if (!course) return
    try {
      await navigator.clipboard.writeText(course.course_code)
      setCopied(true)
      toast.success(`Copied ${course.course_code}`)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy the course code')
    }
  }

  const handleEnrolled = (student: EnrolledStudent) => {
    setStudents((prev) => [student, ...prev.filter((s) => s.enrollment_id !== student.enrollment_id)])
    setCourse((prev) => (prev ? { ...prev, student_count: prev.student_count + 1 } : prev))
  }

  const handleRemove = async () => {
    if (!pendingRemoval) return
    setRemoving(true)
    try {
      await api.delete(`/teacher/courses/${numericCourseId}/students/${pendingRemoval.enrollment_id}`)
      setStudents((prev) => prev.filter((s) => s.enrollment_id !== pendingRemoval.enrollment_id))
      setCourse((prev) =>
        prev ? { ...prev, student_count: Math.max(prev.student_count - 1, 0) } : prev
      )
      toast.success('Student removed from course successfully.')
      setPendingRemoval(null)
    } catch (error: any) {
      const detail = error.response?.data?.detail
      if (error.response?.status === 404) {
        toast.error('This student is not enrolled in this course.')
      } else {
        toast.error(detail || 'Could not remove the student. Please try again.')
      }
    } finally {
      setRemoving(false)
    }
  }

  const handleQuizCreated = () => {
    loadQuizzes()
    loadCourse()
  }

  const togglePublish = async (quiz: CourseQuiz) => {
    setPublishingQuizId(quiz.id)
    try {
      await api.post(`/teacher/quizzes/${quiz.id}/${quiz.is_published ? 'unpublish' : 'publish'}`)
      setQuizzes((prev) =>
        prev.map((q) => (q.id === quiz.id ? { ...q, is_published: !q.is_published } : q))
      )
      toast.success(quiz.is_published ? 'Quiz unpublished' : 'Quiz published')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Could not update the quiz.')
    } finally {
      setPublishingQuizId(null)
    }
  }

  const detailRow = (label: string, value: string) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 py-3 border-b border-white/5 last:border-0">
      <span className="text-sm text-[#64748B]">{label}</span>
      <span className="text-sm font-semibold text-white text-left sm:text-right break-words">{value}</span>
    </div>
  )

  return (
    <div className="min-h-screen flex" style={{ background: '#0A0A0F' }}>
      <TeacherSidebar />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8" style={{ background: '#0A0A0F' }}>
          <button
            type="button"
            onClick={() => navigate('/teacher/courses')}
            className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-white transition-colors mb-5"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to My Courses
          </button>

          {courseLoading ? (
            <div className="flex items-center justify-center py-24">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full"
              />
            </div>
          ) : courseError ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-12 text-center">
              <p className="text-white font-medium">{courseError}</p>
              <Link
                to="/teacher/courses"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
              >
                Back to My Courses
              </Link>
            </div>
          ) : course ? (
            <>
              {/* Course header */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/10 bg-[#0D0D14] p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-white">{course.name}</h1>
                        {course.short_name && (
                          <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-xs font-semibold text-[#94A3B8]">
                            {course.short_name}
                          </span>
                        )}
                      </div>
                      {course.description && (
                        <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed max-w-2xl">
                          {course.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-start lg:items-end gap-2.5">
                    <span className="text-xs text-[#64748B]">Course Code</span>
                    <button
                      type="button"
                      onClick={copyCourseCode}
                      title="Copy course code"
                      className="inline-flex items-center gap-2 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-3.5 py-2 text-sm font-semibold text-[#A5B4FC] hover:bg-[#6366F1]/20 transition-colors duration-200"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {course.course_code}
                    </button>
                    <p className="text-xs text-[#64748B]">Share this code with your students</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    Students: {course.student_count}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4" />
                    Quizzes: {course.quiz_count}
                  </span>
                  <span>Created: {course.created_at}</span>
                </div>
              </motion.div>

              {/* Tabs */}
              <div className="mt-6 flex items-center gap-1 border-b border-white/10 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-200 ${
                      activeTab === tab.id
                        ? 'border-[#6366F1] text-white'
                        : 'border-transparent text-[#64748B] hover:text-[#94A3B8]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mt-6">
                {activeTab === 'overview' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-white/10 bg-[#0D0D14] px-6 py-5"
                  >
                    <h2 className="text-lg font-bold text-white">Course details</h2>
                    <div className="mt-3">
                      {detailRow('Course Name', course.name)}
                      {detailRow('Short Name', course.short_name || '—')}
                      {detailRow('Course Code', course.course_code)}
                      {detailRow('Created', course.created_at || '—')}
                      {detailRow('Enrolled Students', String(students.length))}
                    </div>
                    <div className="mt-5">
                      <p className="text-sm text-[#64748B]">Description</p>
                      <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">
                        {course.description || 'No description added yet.'}
                      </p>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'students' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="mb-5">
                      <h2 className="text-lg font-bold text-white">Students</h2>
                      <p className="text-sm text-[#94A3B8] mt-1">
                        Manage students enrolled in this course.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowAddStudent(true)}
                        className="mt-5 inline-flex w-full sm:w-auto items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-indigo-500/25"
                      >
                        <Plus className="w-4 h-4" />
                        Add Student
                      </button>
                    </div>

                    {studentsLoading ? (
                      <div className="flex items-center justify-center py-16">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full"
                        />
                      </div>
                    ) : studentsError ? (
                      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-10 text-center">
                        <p className="text-sm text-red-300">{studentsError}</p>
                      </div>
                    ) : students.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-6 py-12 text-center">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <p className="mt-4 text-white font-medium">No students enrolled yet</p>
                        <p className="mt-1 text-sm text-[#94A3B8]">
                          Add students using their student ID to enroll them in this course.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="rounded-2xl border border-white/10 bg-[#0D0D14] overflow-x-auto">
                          <table className="w-full min-w-[720px] text-left">
                            <thead>
                              <tr>
                                <th className="py-3.5 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[140px]">
                                  Student ID
                                </th>
                                <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10">
                                  Student Name
                                </th>
                                <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10">
                                  Email
                                </th>
                                <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[130px]">
                                  Joined
                                </th>
                                <th className="py-3.5 pl-4 pr-6 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 text-right w-[110px]">
                                  Action
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {students.map((student) => (
                                <tr
                                  key={student.enrollment_id}
                                  className="border-b border-white/5 hover:bg-white/[0.03] transition-colors duration-150"
                                >
                                  <td className="py-4 pl-6 pr-4 align-middle">
                                    <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-2.5 py-1 text-xs font-semibold tracking-wide text-[#A5B4FC]">
                                      {student.student_id}
                                    </span>
                                  </td>
                                  <td className="py-4 px-4 align-middle">
                                    <div className="flex items-center gap-3">
                                      <div className="w-9 h-9 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                        {student.full_name.charAt(0).toUpperCase()}
                                      </div>
                                      <p className="text-sm font-semibold text-white truncate">
                                        {student.full_name}
                                      </p>
                                    </div>
                                  </td>
                                  <td className="py-4 px-4 align-middle">
                                    <p title={student.email} className="text-sm text-[#94A3B8] truncate max-w-[240px]">
                                      {student.email}
                                    </p>
                                  </td>
                                  <td className="py-4 px-4 align-middle">
                                    <span className="text-sm text-[#64748B] whitespace-nowrap">
                                      {student.joined_at}
                                    </span>
                                  </td>
                                  <td className="py-4 pl-4 pr-6 align-middle text-right">
                                    <button
                                      type="button"
                                      onClick={() => setPendingRemoval(student)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 transition-colors duration-200"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      Remove
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <p className="mt-4 text-xs text-[#64748B]">
                          {students.length} student{students.length === 1 ? '' : 's'} enrolled in this course
                        </p>
                      </>
                    )}
                  </motion.div>
                )}

                {activeTab === 'quizzes' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="mb-5">
                      <h2 className="text-lg font-bold text-white">Quizzes</h2>
                      <p className="text-sm text-[#94A3B8] mt-1">
                        Create and manage quizzes for this course.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowCreateQuiz(true)}
                        className="mt-5 inline-flex w-full sm:w-auto items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-indigo-500/25"
                      >
                        <Plus className="w-4 h-4" />
                        Create Quiz
                      </button>
                    </div>

                    {quizzesLoading ? (
                      <div className="flex items-center justify-center py-16">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full"
                        />
                      </div>
                    ) : quizzesError ? (
                      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-10 text-center">
                        <p className="text-sm text-red-300">{quizzesError}</p>
                      </div>
                    ) : quizzes.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-6 py-12 text-center">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        <p className="mt-4 text-white font-medium">
                          No quizzes created for this course yet.
                        </p>
                        <p className="mt-1 text-sm text-[#94A3B8]">
                          Create your first quiz for this course.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="rounded-2xl border border-white/10 bg-[#0D0D14] overflow-x-auto">
                          <table className="w-full min-w-[760px] text-left">
                            <thead>
                              <tr>
                                <th className="py-3.5 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10">
                                  Quiz Title
                                </th>
                                <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[120px] text-center">
                                  Questions
                                </th>
                                <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[130px]">
                                  Created
                                </th>
                                <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[120px]">
                                  Status
                                </th>
                                <th className="py-3.5 pl-4 pr-6 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 text-right w-[230px]">
                                  Actions
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {quizzes.map((quiz) => (
                                <tr
                                  key={quiz.id}
                                  className="border-b border-white/5 hover:bg-white/[0.03] transition-colors duration-150"
                                >
                                  <td className="py-4 pl-6 pr-4 align-middle">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className="w-9 h-9 rounded-xl bg-[#6366F1]/15 flex items-center justify-center flex-shrink-0">
                                        <FileText className="w-4 h-4 text-[#818CF8]" />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">
                                          {quiz.title}
                                        </p>
                                        {quiz.subject && (
                                          <p className="text-xs text-[#64748B] truncate">{quiz.subject}</p>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-4 px-4 align-middle text-center">
                                    <span className="inline-flex min-w-[2rem] justify-center items-center rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-sm font-semibold text-[#E2E8F0]">
                                      {quiz.question_count}
                                    </span>
                                  </td>
                                  <td className="py-4 px-4 align-middle">
                                    <span className="text-sm text-[#64748B] whitespace-nowrap">
                                      {quiz.created_at}
                                    </span>
                                  </td>
                                  <td className="py-4 px-4 align-middle">
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                        quiz.is_published
                                          ? 'bg-emerald-500/15 text-emerald-400'
                                          : 'bg-amber-500/15 text-amber-400'
                                      }`}
                                    >
                                      {quiz.is_published ? 'Published' : 'Draft'}
                                    </span>
                                  </td>
                                  <td className="py-4 pl-4 pr-6 align-middle text-right">
                                    <div className="inline-flex items-center gap-2">
                                      <Link
                                        to="/teacher/quizzes"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        View
                                      </Link>
                                      <Link
                                        to="/teacher/results"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
                                      >
                                        <BarChart3 className="w-3.5 h-3.5" />
                                        Results
                                      </Link>
                                      <button
                                        type="button"
                                        onClick={() => togglePublish(quiz)}
                                        disabled={publishingQuizId === quiz.id}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/25 text-[#A5B4FC] hover:bg-[#6366F1]/20 transition-colors duration-200 disabled:opacity-50"
                                      >
                                        {quiz.is_published ? 'Unpublish' : 'Publish'}
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <p className="mt-4 text-xs text-[#64748B]">
                          {quizzes.length} quiz{quizzes.length === 1 ? '' : 'zes'} in this course
                        </p>
                      </>
                    )}
                  </motion.div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </main>

      <AddStudentModal
        isOpen={showAddStudent}
        courseId={numericCourseId}
        onClose={() => setShowAddStudent(false)}
        onEnrolled={handleEnrolled}
      />

      <RemoveStudentModal
        student={pendingRemoval}
        removing={removing}
        onClose={() => setPendingRemoval(null)}
        onConfirm={handleRemove}
      />

      {course && (
        <CreateQuizModal
          isOpen={showCreateQuiz}
          courseId={course.id}
          courseName={course.name}
          courseCode={course.course_code}
          onClose={() => setShowCreateQuiz(false)}
          onQuizCreated={handleQuizCreated}
        />
      )}
    </div>
  )
}