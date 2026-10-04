import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lightbulb, ArrowRight, ArrowLeft } from "lucide-react";
import { api } from "../utils/api";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export default function JoinQuiz() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get("code") || "");
  const [_quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    try {
      const joinedCode = code.trim().toUpperCase();
      const response = await api.get(`/quiz/join/${joinedCode}`);
      setQuiz(response.data);
      if (user?.role === "student") {
        navigate(`/quiz/${response.data.id}?code=${joinedCode}`);
      } else {
        navigate(`/login?next=/quiz/${response.data.id}?code=${joinedCode}`);
      }
    } catch (err: any) {
      const status = err.response?.status;
      const detail = err.response?.data?.detail || "Invalid quiz code";
      if (status === 404 && user?.role === "student") {
        toast.error("Quiz not found. Ask your teacher for the correct code.");
      } else {
        setError(detail);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get("code")) {
      handleJoin(new Event("submit") as any);
    }
  }, []);

  return (
    <div
      className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden"
      style={{ background: "#0A0A0F" }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#6366F1] opacity-10 blur-[110px]"></div>
        <div className="absolute -bottom-40 -right-20 w-[380px] h-[380px] rounded-full bg-[#8B5CF6] opacity-10 blur-[110px]"></div>
        <Lightbulb className="absolute -bottom-24 -left-16 w-[360px] h-[360px] text-[#6366F1] opacity-[0.04]" />
        <div className="absolute top-[20%] right-[10%] w-16 h-16 rounded-2xl border border-white/5 bg-white/[0.02] rotate-12 hidden sm:block"></div>
        <div className="absolute bottom-[16%] left-[12%] w-10 h-10 rounded-xl border border-white/5 bg-white/[0.02] -rotate-12 hidden sm:block"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-[460px]"
      >
        <div className="join-card px-6 py-9 sm:px-9 sm:py-10 text-center">
          <div className="join-card-grid" aria-hidden="true" />

          <div className="relative">
            <span className="join-card-icon">
              <Lightbulb className="w-6 h-6" />
            </span>

            <span className="mt-5 inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A5B4FC]">
              Student Quiz Access
            </span>

            <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Join a Quiz
            </h1>
            <p className="mt-2 text-[#94A3B8] text-sm">
              Enter the quiz code shared by your teacher
            </p>

            <form onSubmit={handleJoin} className="mt-7 space-y-3">
              <input
                type="text"
                placeholder="Enter Quiz Code (e.g. QZ-XXXX)"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full px-6 py-4 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 focus:shadow-[0_0_28px_-8px_rgba(99,102,241,0.65)] transition-all duration-200 text-lg font-mono tracking-wider uppercase text-center"
                maxLength={7}
              />

              {error && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !code.trim()}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold hover:brightness-110 hover:-translate-y-0.5 transition-all shadow-lg shadow-indigo-500/25 text-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                {loading ? "Joining..." : "Join Quiz"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <p className="pt-1 text-xs text-[#64748B]">
                Quiz codes are provided by your teacher.
              </p>
            </form>

            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm text-[#64748B] hover:text-[#A5B4FC] transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
