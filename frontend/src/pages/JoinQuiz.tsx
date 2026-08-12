import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "#0A0A0F" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Join a Quiz</h1>
          <p className="text-[#94A3B8]">
            Enter the quiz code shared by your teacher
          </p>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Enter Quiz Code (e.g. QZ-XXXX)"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full px-6 py-4 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/50 text-lg font-mono tracking-wider uppercase text-center"
              maxLength={7}
            />
          </div>
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold hover:brightness-110 hover:-translate-y-0.5 transition-all shadow-lg shadow-indigo-500/25 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Joining..." : "Join Quiz"}
          </button>
        </form>

        <p className="text-center mt-6 text-[#94A3B8]">
          <Link to="/" className="text-[#818CF8] hover:underline">
            Back to Home
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
