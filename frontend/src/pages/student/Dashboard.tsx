import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Clock, TrendingUp, Plus, Play, Award } from "lucide-react";
import { motion } from "framer-motion";
import { api } from "../../utils/api";
import toast from "react-hot-toast";

export default function StudentDashboard() {
  const [availableQuizzes, setAvailableQuizzes] = useState<any[]>([]);
  const [recentResults, setRecentResults] = useState<any[]>([]);
  const [joinCode, setJoinCode] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/student/dashboard");
        const data = response.data;
        setAvailableQuizzes(data.available_quizzes || []);
        setRecentResults(data.recent_results || []);
      } catch (error) {
        console.error("Failed to fetch dashboard", error);
      }
    };
    fetchDashboard();
  }, []);

  const handleJoinWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      const response = await api.get(
        `/quiz/join/${joinCode.trim().toUpperCase()}`,
      );
      const quizId = response.data.id;
      navigate(`/quiz/${quizId}?code=${joinCode.trim().toUpperCase()}`);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Invalid quiz code");
    }
  };

  const metrics = {
    quizzesAvailable: availableQuizzes.length,
    quizzesCompleted: recentResults.length,
    avgScore:
            recentResults.length > 0
              ? Math.round(
                  recentResults.reduce(
                    (acc, r) => acc + (r.score / (r.maxScore || r.max_score)) * 100,
                    0,
                  ) / recentResults.length,
                )
        : 0,
  };

  return (
    <div className="min-h-screen p-6" style={{ background: "#0A0A0F" }}>
      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white">Welcome back!</h1>
          <p className="text-[#94A3B8] mt-1">Ready to continue learning?</p>
        </motion.div>

        {/* Join with Code */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <form
            onSubmit={handleJoinWithCode}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              placeholder="Enter Quiz Code (e.g. QZ-4829)"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="flex-1 px-6 py-4 rounded-xl bg-[#111118] border border-white/10 text-white placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/50 text-lg font-mono tracking-wider uppercase"
              maxLength={7}
            />
            <button
              type="submit"
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold hover:brightness-110 hover:-translate-y-0.5 transition-all shadow-lg shadow-indigo-500/25 text-lg"
            >
              Join Quiz
            </button>
          </form>
        </motion.div>

        {/* Metrics */}
        <div className="grid sm:grid-cols-3 gap-6 mb-8">
          {[
            {
              label: "Quizzes Available",
              value: metrics.quizzesAvailable,
              icon: <Plus className="w-5 h-5" />,
              color: "text-[#818CF8]",
            },
            {
              label: "Completed",
              value: metrics.quizzesCompleted,
              icon: <Award className="w-5 h-5" />,
              color: "text-[#10B981]",
            },
            {
              label: "Average Score",
              value: `${metrics.avgScore}%`,
              icon: <TrendingUp className="w-5 h-5" />,
              color: "text-[#8B5CF6]",
            },
          ].map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="metric-card"
            >
              <div className="flex items-center justify-between mb-4">
                <span className={`metric-icon ${metric.color}`}>
                  {metric.icon}
                </span>
                <span className="text-2xl font-bold text-white">
                  {metric.value}
                </span>
              </div>
              <p className="text-[#94A3B8]">{metric.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Available Quizzes */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-6">
              Available Quizzes
            </h2>
            <div className="space-y-4">
              {availableQuizzes.map((quiz, idx) => (
                <motion.div
                  key={quiz.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="quiz-card"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-[#6366F1]/20 to-[#8B5CF6]/10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                      <BookOpen className="w-7 h-7 text-[#818CF8]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-lg">
                        {quiz.title}
                      </h3>
                      <p className="text-[#94A3B8]">{quiz.subject}</p>
                      <div className="flex items-center space-x-4 mt-1 text-sm text-[#64748B]">
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {quiz.timeLimit}m
                        </span>
                        <span>{quiz.questions} questions</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/quiz/${quiz.id}`}
                    className="flex items-center px-6 py-3 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold rounded-xl hover:brightness-110 hover:-translate-y-0.5 transition-all shadow-lg shadow-indigo-500/25"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Recent Results */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">
              Recent Results
            </h2>
            <div className="space-y-4">
              {recentResults.map((result, idx) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="result-card"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-white">{result.title}</h3>
                    <span
                      className={`font-bold text-lg ${
                        (result.score / (result.maxScore || result.max_score)) * 100 >= 70
                          ? "text-[#10B981]"
                          : "text-[#EF4444]"
                      }`}
                    >
                      {Math.round((result.score / (result.maxScore || result.max_score)) * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-[#64748B]">
                    <span className="flex items-center">
                      <Award className="w-4 h-4 mr-1" />
                      {new Date(result.completed_at).toLocaleDateString()}
                    </span>
                    <span>
                      {result.score}/{result.maxScore || result.max_score} points
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
