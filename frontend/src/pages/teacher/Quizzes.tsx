import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  FileText,
  FolderPlus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import toast from "react-hot-toast";

interface TeacherQuiz {
  id: number;
  title: string;
  subject: string | null;
  course_id: number | null;
  created_at: string;
  is_published: boolean;
  join_code: string | null;
  questions: unknown[];
}

interface TeacherCourse {
  id: number;
  name: string;
  quiz_count: number;
}

type CourseFilter = "all" | "unassigned" | number;
type StatusFilter = "all" | "published" | "draft";

const inputClass =
  "w-full px-4 py-2.5 text-sm bg-[#111118] border border-white/10 rounded-xl text-white placeholder-[#4B5563] focus:outline-none focus:border-[#6366F1] transition-colors duration-200";

export default function Quizzes() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState<TeacherQuiz[]>([]);
  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [courseFilter, setCourseFilter] = useState<CourseFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const [quizToDelete, setQuizToDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [assignTarget, setAssignTarget] = useState<TeacherQuiz | null>(null);
  const [assignCourseId, setAssignCourseId] = useState<string>("");
  const [assigning, setAssigning] = useState(false);

  const handleLogout = () => {
    logout();
  };

  const loadData = useCallback(async () => {
    try {
      const [quizResponse, courseResponse] = await Promise.all([
        api.get("/teacher/quizzes", { params: { limit: 1000 } }),
        api.get("/teacher/courses"),
      ]);
      setQuizzes(quizResponse.data.quizzes || []);
      setCourses(courseResponse.data.courses || []);
      setLoadError("");
    } catch (error: any) {
      setLoadError(
        error.response?.data?.detail || "Failed to load quizzes. Please try again.",
      );
      toast.error("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Only the signed-in teacher's courses are ever offered, so a legacy quiz
  // can never be moved onto somebody else's course.
  const courseNameById = useMemo(() => {
    const map = new Map<number, string>();
    courses.forEach((course) => map.set(course.id, course.name));
    return map;
  }, [courses]);

  const courseNameFor = useCallback(
    (quiz: TeacherQuiz) =>
      quiz.course_id ? courseNameById.get(quiz.course_id) || "Unassigned" : "Unassigned",
    [courseNameById],
  );

  const filteredQuizzes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      if (courseFilter === "unassigned" && quiz.course_id) return false;
      if (
        typeof courseFilter === "number" &&
        quiz.course_id !== courseFilter
      ) {
        return false;
      }
      if (statusFilter === "published" && !quiz.is_published) return false;
      if (statusFilter === "draft" && quiz.is_published) return false;
      if (
        term &&
        !quiz.title.toLowerCase().includes(term) &&
        !(quiz.subject || "").toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [quizzes, courseFilter, statusFilter, search]);

  const filtersAreActive =
    courseFilter !== "all" || statusFilter !== "all" || search.trim() !== "";

  const resetFilters = () => {
    setCourseFilter("all");
    setStatusFilter("all");
    setSearch("");
  };

  const formatDate = (value: string) => {
    if (!value) return "—";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? "—"
      : parsed.toLocaleDateString();
  };

  const publishQuiz = async (quiz: TeacherQuiz) => {
    try {
      const response = await api.post(`/teacher/quizzes/${quiz.id}/publish`);
      const joinCode = response.data.join_code;
      setQuizzes((prev) =>
        prev.map((q) =>
          q.id === quiz.id
            ? { ...q, is_published: true, join_code: joinCode ?? q.join_code }
            : q,
        ),
      );
      toast.success("Quiz published");
    } catch (error) {
      toast.error("Failed to publish quiz");
    }
  };

  const unpublishQuiz = async (quiz: TeacherQuiz) => {
    try {
      await api.post(`/teacher/quizzes/${quiz.id}/unpublish`);
      setQuizzes((prev) =>
        prev.map((q) =>
          q.id === quiz.id ? { ...q, is_published: false } : q,
        ),
      );
      toast.success("Quiz unpublished");
    } catch (error) {
      toast.error("Failed to unpublish quiz");
    }
  };

  const cancelDelete = () => {
    setQuizToDelete(null);
  };

  const deleteQuiz = async () => {
    if (!quizToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/teacher/quizzes/${quizToDelete}`);
      setQuizzes((prev) => prev.filter((q) => q.id !== quizToDelete));
      toast.success("Quiz deleted successfully");
    } catch (error) {
      toast.error("Failed to delete quiz");
    } finally {
      setDeleting(false);
      setQuizToDelete(null);
    }
  };

  const openAssignModal = (quiz: TeacherQuiz) => {
    setAssignTarget(quiz);
    setAssignCourseId("");
  };

  const closeAssignModal = () => {
    if (assigning) return;
    setAssignTarget(null);
    setAssignCourseId("");
  };

  const confirmAssign = async () => {
    if (!assignTarget) return;
    const courseId = Number(assignCourseId);
    if (!courseId) {
      toast.error("Select a course first");
      return;
    }

    setAssigning(true);
    try {
      const response = await api.patch(
        `/teacher/quizzes/${assignTarget.id}/course`,
        { course_id: courseId },
      );
      const updated = response.data as TeacherQuiz;

      // Keep the table and the per-course quiz counts in sync immediately.
      setQuizzes((prev) =>
        prev.map((q) =>
          q.id === updated.id ? { ...q, course_id: updated.course_id } : q,
        ),
      );
      setCourses((prev) =>
        prev.map((course) => {
          // Moving within the same course must not change its count.
          if (course.id === updated.course_id) {
            return assignTarget.course_id === course.id
              ? course
              : { ...course, quiz_count: course.quiz_count + 1 };
          }
          if (course.id === assignTarget.course_id) {
            return { ...course, quiz_count: Math.max(0, course.quiz_count - 1) };
          }
          return course;
        }),
      );

      toast.success(
        `Quiz assigned to ${
          (updated.course_id && courseNameById.get(updated.course_id)) || "course"
        }`,
      );
      setAssignTarget(null);
      setAssignCourseId("");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Failed to assign quiz");
    } finally {
      setAssigning(false);
    }
  };

  const unassignedCount = quizzes.filter((q) => !q.course_id).length;

  return (
    <div className="min-h-screen flex" style={{ background: "#0A0A0F" }}>
      <TeacherSidebar onLogout={handleLogout} />

      <main className="flex-1 md:ml-64 pt-0">
        <div className="p-6 md:px-4 md:py-8" style={{ background: "#0A0A0F" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-3xl font-bold text-white">My Quizzes</h1>
            <p className="text-[#94A3B8] mt-1">
              Manage quizzes across all your courses.
            </p>
          </motion.div>

          {loadError && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-red-300">{loadError}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  loadData();
                }}
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-medium text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && quizzes.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid gap-4 md:grid-cols-3 mb-6"
            >
              <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Total Quizzes
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {quizzes.length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Published
                </p>
                <p className="mt-1 text-2xl font-bold text-emerald-400">
                  {quizzes.filter((q) => q.is_published).length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Unassigned
                </p>
                <p className="mt-1 text-2xl font-bold text-amber-400">
                  {unassignedCount}
                </p>
              </div>
            </motion.div>
          )}

          {!loading && quizzes.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)] mb-6"
            >
              <div>
                <label
                  htmlFor="course-filter"
                  className="block text-sm font-medium text-[#94A3B8] mb-2"
                >
                  Course
                </label>
                <select
                  id="course-filter"
                  value={courseFilter}
                  onChange={(e) =>
                    setCourseFilter(
                      e.target.value === "unassigned"
                        ? "unassigned"
                        : e.target.value === "all"
                          ? "all"
                          : Number(e.target.value),
                    )
                  }
                  className={inputClass}
                >
                  <option value="all">All Courses</option>
                  <option value="unassigned">Unassigned</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="status-filter"
                  className="block text-sm font-medium text-[#94A3B8] mb-2"
                >
                  Status
                </label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className={inputClass}
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="quiz-search"
                  className="block text-sm font-medium text-[#94A3B8] mb-2"
                >
                  Search
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="quiz-search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search quizzes..."
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-10 h-10 rounded-full border-2 border-[#6366F1]/20 border-t-[#6366F1] animate-spin" />
            </div>
          ) : quizzes.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-white/10 bg-[#0D0D14] px-6 py-14 text-center"
            >
              <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-white">
                No quizzes created yet.
              </h2>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-md mx-auto">
                Create a quiz from one of your courses.
              </p>
              <button
                type="button"
                onClick={() => navigate("/teacher/courses")}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-indigo-500/25"
              >
                <BookOpen className="w-4 h-4" />
                Go to My Courses
              </button>
            </motion.div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D0D14] px-6 py-14 text-center">
              <h2 className="text-lg font-semibold text-white">
                No quizzes match your filters.
              </h2>
              <p className="mt-2 text-sm text-[#94A3B8]">
                Try a different course, status or search term.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 px-5 py-2.5 text-sm font-medium rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border border-white/10 bg-[#0D0D14] overflow-x-auto"
            >
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr>
                    <th className="py-3.5 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10">
                      Quiz Title
                    </th>
                    <th className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 w-[200px]">
                      Course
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
                    <th className="py-3.5 pl-4 pr-6 text-xs font-semibold uppercase tracking-wider text-[#64748B] border-b border-white/10 text-right w-[300px]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuizzes.map((quiz) => (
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
                              <p className="text-xs text-[#64748B] truncate">
                                {quiz.subject}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-middle">
                        {quiz.course_id ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/25 px-2.5 py-1 text-xs font-semibold text-[#A5B4FC] max-w-full">
                            <span className="truncate">
                              {courseNameFor(quiz)}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 text-xs font-semibold text-amber-400">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 align-middle text-center">
                        <span className="inline-flex min-w-[2rem] justify-center items-center rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-sm font-semibold text-[#E2E8F0]">
                          {quiz.questions?.length || 0}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <span className="text-sm text-[#64748B] whitespace-nowrap">
                          {formatDate(quiz.created_at)}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            quiz.is_published
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-amber-500/15 text-amber-400"
                          }`}
                        >
                          {quiz.is_published ? "Published" : "Draft"}
                        </span>
                      </td>

                      <td className="py-4 pl-4 pr-6 align-middle text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {quiz.course_id ? (
                            <Link
                              to={`/teacher/courses/${quiz.course_id}?tab=quizzes`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              View
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openAssignModal(quiz)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 transition-colors duration-200"
                            >
                              <FolderPlus className="w-3.5 h-3.5" />
                              Assign to Course
                            </button>
                          )}

                          <Link
                            to="/teacher/results"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200"
                          >
                            <BarChart3 className="w-3.5 h-3.5" />
                            Results
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              quiz.is_published
                                ? unpublishQuiz(quiz)
                                : publishQuiz(quiz)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/25 text-[#A5B4FC] hover:bg-[#6366F1]/20 transition-colors duration-200"
                          >
                            {quiz.is_published ? "Unpublish" : "Publish"}
                          </button>

                          <button
                            type="button"
                            onClick={() => setQuizToDelete(quiz.id)}
                            aria-label={`Delete ${quiz.title}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors duration-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {!loading && quizzes.length > 0 && filteredQuizzes.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#64748B]">
                Showing {filteredQuizzes.length} of {quizzes.length} quiz
                {quizzes.length === 1 ? "" : "zes"}
                {filtersAreActive && " (filtered)"}
              </p>
              {filtersAreActive && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#818CF8] hover:text-[#A5B4FC] transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {assignTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4"
            onClick={closeAssignModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
              style={{
                background: "linear-gradient(180deg, #14141C 0%, #0D0D14 100%)",
                border: "1px solid rgba(99,102,241,0.28)",
                boxShadow:
                  "0 0 60px -16px rgba(99,102,241,0.45), 0 28px 60px -28px rgba(0,0,0,0.95)",
              }}
            >
              <div className="flex items-start justify-between gap-4 mb-1">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Assign to Course
                  </h2>
                  <p className="text-sm text-[#94A3B8] mt-1">
                    Link this quiz to one of your courses.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeAssignModal}
                  aria-label="Close"
                  className="p-2 -mt-1 -mr-1 rounded-lg text-[#64748B] hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-4 rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-[#E2E8F0] truncate">
                {assignTarget.title}
              </p>

              <div className="mt-5">
                <label
                  htmlFor="assign-course"
                  className="block text-sm font-medium text-[#94A3B8] mb-2"
                >
                  Select Course <span className="text-[#818CF8]">*</span>
                </label>
                <select
                  id="assign-course"
                  value={assignCourseId}
                  onChange={(e) => setAssignCourseId(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select a course...</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              {courses.length === 0 && (
                <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                  You do not own any courses yet, so this quiz cannot be assigned.
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                <button
                  type="button"
                  onClick={closeAssignModal}
                  disabled={assigning}
                  className="px-5 py-2.5 text-sm font-medium rounded-xl bg-white/5 border border-white/10 text-[#E2E8F0] hover:bg-white/10 transition-colors duration-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmAssign}
                  disabled={assigning || !assignCourseId}
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {assigning ? "Assigning..." : "Assign Quiz"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quizToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={cancelDelete}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="p-6 rounded-2xl max-w-sm w-full mx-4"
              style={{
                background: "#111118",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white mb-2">
                Delete Quiz
              </h3>
              <p className="text-[#94A3B8] text-sm mb-6">
                Are you sure you want to permanently delete this quiz? This
                action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelDelete}
                  disabled={deleting}
                  className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-[#94A3B8] hover:text-white hover:border-white/20 transition-all text-sm disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={deleteQuiz}
                  disabled={deleting}
                  className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-all text-sm disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
