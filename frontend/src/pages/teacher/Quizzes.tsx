import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Settings,
  LogOut,
  Upload,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  Copy,
  Share2,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import toast from "react-hot-toast";

export default function Quizzes() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("quizzes");
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [quizToDelete, setQuizToDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-5 h-5" />,
      path: "/teacher/dashboard",
    },
    {
      id: "upload",
      label: "Upload PDF",
      icon: <Upload className="w-5 h-5" />,
      path: "/teacher/upload",
    },
    {
      id: "quizzes",
      label: "My Quizzes",
      icon: <FileText className="w-5 h-5" />,
      path: "/teacher/quizzes",
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: <BarChart3 className="w-5 h-5" />,
      path: "/teacher/analytics",
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="w-5 h-5" />,
      path: "/teacher/settings",
    },
  ];

  const handleLogout = () => {
    logout();
  };

  useEffect(() => {
    const path = location.pathname.split("/")[2];
    if (path && menuItems.some((item) => item.id === path)) {
      setActiveTab(path);
    }
  }, [location.pathname]);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await api.get("/teacher/quizzes");
        setQuizzes(response.data.quizzes || []);
      } catch (error) {
        toast.error("Failed to load quizzes");
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  const publishQuiz = async (quizId: number) => {
    try {
      const response = await api.post(`/teacher/quizzes/${quizId}/publish`);
      const joinCode = response.data.join_code;
      setQuizzes(
        quizzes.map((q) =>
          q.id === quizId
            ? { ...q, is_published: true, join_code: joinCode }
            : q,
        ),
      );
      toast.success("Quiz published");
    } catch (error) {
      toast.error("Failed to publish quiz");
    }
  };

  const unpublishQuiz = async (quizId: number) => {
    try {
      await api.post(`/teacher/quizzes/${quizId}/unpublish`);
      setQuizzes(
        quizzes.map((q) =>
          q.id === quizId ? { ...q, is_published: false } : q,
        ),
      );
      toast.success("Quiz unpublished");
    } catch (error) {
      toast.error("Failed to unpublish quiz");
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Code copied!");
    } catch (error) {
      toast.error("Failed to copy code");
    }
  };

  const shareQuiz = async (quizId: number) => {
    const quiz = quizzes.find((q) => q.id === quizId);
    if (!quiz?.join_code) return;
    const shareUrl = `${window.location.origin}/quiz/join?code=${quiz.join_code}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied!");
    } catch (error) {
      toast.success("Share link ready");
    }
  };

  const confirmDelete = async (quizId: number) => {
    setQuizToDelete(quizId);
  };

  const cancelDelete = () => {
    setQuizToDelete(null);
  };

  const deleteQuiz = async () => {
    if (!quizToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/teacher/quizzes/${quizToDelete}`);
      setQuizzes(quizzes.filter((q) => q.id !== quizToDelete));
      toast.success("Quiz deleted successfully");
    } catch (error) {
      toast.error("Failed to delete quiz");
    } finally {
      setDeleting(false);
      setQuizToDelete(null);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#0A0A0F" }}>
      {/* Sidebar */}
      <aside
        className={`${
          isCollapsed ? "w-20" : "w-60"
        } sidebar-premium transition-all duration-300 hidden md:flex flex-col relative z-10`}
      >
        <div className="p-6 flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent">
                QuizGenius
              </span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[#64748B] hover:text-white"
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`sidebar-item ${activeTab === item.id ? "active" : ""}`}
            >
              {item.icon}
              {!isCollapsed && (
                <span className="font-medium">{item.label}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/6">
          <div className="flex items-center space-x-3 p-3 bg-[#111118] rounded-xl">
            <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white font-semibold">
              {user?.full_name?.charAt(0) || "T"}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {user?.full_name || "Teacher"}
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

      <main className={`flex-1 ${isCollapsed ? "md:ml-20" : "md:ml-64"} pt-0`}>
        <div className="p-6 md:p-8" style={{ background: "#0A0A0F" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-white">My Quizzes</h1>
            <p className="text-[#94A3B8] mt-1">
              Manage and track your quiz performance
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <Link
              to="/teacher/upload"
              className="btn-premium-primary inline-flex items-center"
            >
              <Upload className="w-5 h-5 mr-2" />
              Create New Quiz
            </Link>
          </motion.div>

          <div className="grid gap-4">
            {loading ? (
              <p className="text-center text-[#94A3B8] py-8">
                Loading quizzes...
              </p>
            ) : quizzes.length === 0 ? (
              <p className="text-center text-[#94A3B8] py-8">
                No quizzes yet. Create your first quiz!
              </p>
            ) : (
              quizzes.map((quiz, idx) => (
                <motion.div
                  key={quiz.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-6 rounded-2xl"
                  style={{
                    background: "#111118",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-[#6366F1]/20 rounded-xl flex items-center justify-center">
                        <FileText className="w-6 h-6 text-[#818CF8]" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {quiz.title}
                        </h3>
                        <p className="text-[#94A3B8] text-sm">
                          {quiz.subject} • {quiz.questions?.length || 0}{" "}
                          questions
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${quiz.is_published ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"}`}
                      >
                        {quiz.is_published ? "Published" : "Draft"}
                      </span>
                    </div>
                  </div>
                  {quiz.is_published && quiz.join_code && (
                    <div className="mt-4 p-3 rounded-xl bg-[#0D0D14] border border-[#6366F1]/20 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[#64748B] uppercase tracking-wider">
                          Quiz Code
                        </span>
                        <span className="text-xl font-mono font-bold text-white tracking-wider">
                          {quiz.join_code}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyCode(quiz.join_code)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#94A3B8] hover:text-white transition-all"
                          title="Copy Code"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => shareQuiz(quiz.id)}
                          className="p-2 rounded-lg bg-[#6366F1]/20 hover:bg-[#6366F1]/30 text-[#818CF8] transition-all"
                          title="Share"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                    <div className="grid grid-cols-4 gap-4 mt-6 pt-4 border-t border-white/10">
                    <div>
                      <p className="text-xs text-[#64748B] mb-1">Total Score</p>
                      <p className="text-white font-semibold">
                        {quiz.total_score ?? quiz.questions?.reduce((sum: number, q: any) => sum + (q.points || 0), 0) ?? 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B] mb-1">Time Limit</p>
                      <p className="text-white font-semibold">
                        {quiz.time_limit || "Not set"} min
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B] mb-1">Difficulty</p>
                      <p className="text-white font-semibold">
                        {quiz.difficulty
                          ? quiz.difficulty.charAt(0).toUpperCase() +
                            quiz.difficulty.slice(1)
                          : "Medium"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B] mb-1">Created</p>
                      <p className="text-white font-semibold">
                        {new Date(quiz.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    {quiz.is_published ? (
                      <button
                        onClick={() => unpublishQuiz(quiz.id)}
                        className="px-4 py-2 rounded-lg bg-[#111118] border border-white/10 text-[#94A3B8] hover:text-red-400 hover:border-red-500/50 transition-all text-sm"
                      >
                        Unpublish
                      </button>
                    ) : (
                      <button
                        onClick={() => publishQuiz(quiz.id)}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white hover:brightness-110 transition-all text-sm"
                      >
                        Publish
                      </button>
                    )}
                    <button
                      onClick={() => confirmDelete(quiz.id)}
                      className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all text-sm flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </main>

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
              style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.08)" }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white mb-2">Delete Quiz</h3>
              <p className="text-[#94A3B8] text-sm mb-6">
                Are you sure you want to permanently delete this quiz? This action cannot be undone.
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
