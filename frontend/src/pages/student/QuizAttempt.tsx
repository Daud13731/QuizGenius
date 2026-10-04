import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  CheckCircle,
  Award,
  Timer,
  AlertTriangle,
  BookOpen,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../../utils/api";
import { getQuotaError, type QuotaErrorDetail } from "../../utils/subscription";
import toast from "react-hot-toast";
import StepBasedQuestion from "../../components/StepBasedQuestion";
import QuizGeniusLogo from "../../components/QuizGeniusLogo";

interface Question {
  id: number;
  text: string;
  options?: string[];
  question_type: "mcq" | "true_false" | "short_answer" | "long_answer" | "step_based";
  steps?: any[];
  points?: number;
}

export default function QuizAttempt() {
  const { id } = useParams();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(
    new Set(),
  );
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizCourseName, setQuizCourseName] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quotaBlock, setQuotaBlock] = useState<QuotaErrorDetail | null>(null);
  const [totalTime, setTotalTime] = useState(45 * 60);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const submitAttemptIdRef = useRef<number | null>(null);
  const submitQuizRef = useRef<any>(null);

  useEffect(() => {
    submitAttemptIdRef.current = attemptId;
  }, [attemptId]);

  useEffect(() => {
    submitQuizRef.current = quiz;
  }, [quiz]);

  const handleSubmit = useCallback(async () => {
    const currentAttemptId = submitAttemptIdRef.current;
    const currentQuiz = submitQuizRef.current;
    if (!currentAttemptId) return;
    setIsSubmitting(true);
    try {
      const answersArray = Object.entries(answers).map(
        ([questionId, answer]) => {
          const qId = parseInt(questionId, 10)
          const question = questions.find(q => q.id === qId)
          let answerData: any = {
            question_id: qId,
            answer: answer,
          }
          if (question?.question_type === "step_based") {
            answerData.type = "step_based"
            answerData.step_answers = Array.isArray(answer) ? answer : []
          }
          return answerData
        },
      );

      await api.post(`/student/attempt/submit`, {
        attempt_id: currentAttemptId,
        answers: answersArray,
      });

      if (currentQuiz) {
        window.location.href = `/quiz/${currentQuiz.id}/results?attempt_id=${currentAttemptId}`;
      } else {
        window.location.href = "/student/dashboard";
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Failed to submit quiz");
      setIsSubmitting(false);
    }
  }, [answers, questions]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timeLeft, handleSubmit]);

  useEffect(() => {
    const startQuizFlow = async () => {
      if (!id) return;
      try {
        const urlCode = new URLSearchParams(window.location.search).get("code");
        let quizId = Number(id);

        if (urlCode) {
          const quizRes = await api.get(`/quiz/join/${urlCode.toUpperCase()}`);
          const quizData = quizRes.data;
          setQuiz(quizData);
          setQuestions(quizData.questions || []);
          setQuizTitle(quizData.title);
          setQuizCourseName(quizData.course_name || null);
          if (quizData.time_limit) {
            const t = quizData.time_limit * 60;
            setTimeLeft(t);
            setTotalTime(t);
          }
          quizId = quizData.id;
        }

        const startRes = await api.post(`/student/quizzes/${quizId}/start`);
        setAttemptId(startRes.data.id);

        if (!urlCode) {
          const quizRes = await api.get(`/student/quizzes/${quizId}`);
          const quizData = quizRes.data;
          setQuiz(quizData);
          setQuestions(quizData.questions || []);
          setQuizTitle(quizData.title);
          setQuizCourseName(quizData.course_name || null);
          if (quizData.time_limit) {
            const t = quizData.time_limit * 60;
            setTimeLeft(t);
            setTotalTime(t);
          }
        }
      } catch (error: any) {
        console.error("Error starting quiz:", error);
        const quota = getQuotaError(error);
        if (quota) {
          setQuotaBlock(quota);
        } else {
          toast.error(error.response?.data?.detail || "Failed to start quiz");
        }
      } finally {
        setIsLoading(false);
      }
    };
    startQuizFlow();
  }, [id]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getTimerColor = () => {
    const percentage = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
    if (percentage < 10) return "text-red-400";
    if (percentage < 25) return "text-amber-400";
    return "text-emerald-400";
  };

  const getProgressPercentage = () => {
    if (totalQuestions === 0) return 0;
    return Math.round((answeredCount / totalQuestions) * 100);
  };

  const getProgressColor = () => {
    const p = getProgressPercentage();
    if (p === 100) return "from-emerald-500 to-teal-400";
    if (p >= 50) return "from-[#6366F1] to-[#8B5CF6]";
    return "from-[#6366F1] to-[#8B5CF6]";
  };

  const handleAnswer = (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleStepComplete = (questionId: number, stepAnswers: string[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: stepAnswers }));
  };

  const toggleFlag = (questionId: number) => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;
  const currentQ = questions[currentQuestion];
  const isFlagged = currentQ ? flaggedQuestions.has(currentQ.id) : false;
  const isLast = currentQuestion === totalQuestions - 1;
  const isFirst = currentQuestion === 0;

  if (quotaBlock) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8 text-center"
        >
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-amber-500/15 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-amber-400" />
          </div>
          <h1 className="text-xl font-bold text-amber-200">
            {quotaBlock.message}
          </h1>
          <p className="mt-2 text-sm text-amber-300/90">{quotaBlock.usage_text}</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/student/subscription"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all shadow-lg shadow-indigo-500/25"
            >
              Upgrade Plan
            </Link>
            <Link
              to="/student/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
          <p className="mt-5 text-xs text-slate-500">
            Your previous results and completed attempts are still available on
            your dashboard.
          </p>
        </motion.div>
      </div>
    );
  }

  if (questions.length === 0 && !isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No questions available for this quiz.</p>
          <Link
            to="/student/dashboard"
            className="inline-block mt-6 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a14] text-slate-100 relative overflow-x-hidden overflow-y-auto">
      {/* Subtle ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/5 via-transparent to-[#8B5CF6]/5 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-r from-[#6366F1]/10 to-[#8B5CF6]/10 blur-[100px] pointer-events-none" />

      <div className="relative z-10">
        {/* Compact Exam Header */}
        <header className="border-b border-[#6366F1]/10 bg-[#0d0d1a]/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4 min-w-0">
              <Link
                to="/student/dashboard"
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#6366F1]/10 hover:bg-[#6366F1]/20 text-slate-300 hover:text-white transition-colors"
                title="Exit quiz"
              >
                <ChevronLeft className="w-5 h-5" />
              </Link>
              <QuizGeniusLogo className="hidden sm:flex" />
              <div className="hidden sm:block h-5 w-px bg-[#6366F1]/20" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-400 truncate max-w-[120px] sm:max-w-[200px] md:max-w-[300px]">
                    {quizTitle || "Loading..."}
                  </p>
                  {quizCourseName && (
                    <p className="text-xs text-slate-500 truncate max-w-[120px] sm:max-w-[200px] md:max-w-[300px]">
                      {quizCourseName}
                    </p>
                  )}
                </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#11111a] border border-[#6366F1]/10">
                <Timer className={`w-4 h-4 ${getTimerColor()}`} />
                <span className={`text-sm font-bold tracking-wider ${getTimerColor()}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Loading state */}
        {isLoading && questions.length === 0 ? (
          <div className="flex items-center justify-center py-32">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-10 h-10 border-3 border-[#6366F1] border-t-transparent rounded-full"
            />
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className="grid lg:grid-cols-[2fr_1fr] gap-6">
              {/* Question Area */}
              <div className="min-w-0">
                {/* Question Card */}
                <motion.div
                  key={`card-${currentQuestion}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="rounded-2xl border border-[#6366F1]/10 bg-[#11111a] p-6 sm:p-8 shadow-xl shadow-black/30 mb-6"
                >
                  {/* Question header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#6366F1]/15 border border-[#6366F1]/20">
                        <span className="text-[#8B5CF6] font-bold text-sm">
                          Q{currentQuestion + 1}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Question {currentQuestion + 1} of {totalQuestions}
                      </span>
                    </div>
                    {currentQ?.question_type === "mcq" && (
                      <span className="px-2.5 py-1 text-[10px] font-semibold text-slate-400 uppercase rounded-full bg-slate-700/40">
                        MCQ
                      </span>
                    )}
                  </div>

                  {/* Question text */}
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-100 mb-6 sm:mb-8 leading-relaxed break-words">
                    {currentQ?.text}
                  </h2>

                  {/* Answer options */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentQuestion}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="space-y-3"
                    >
                      {currentQ?.question_type === "mcq" ||
                      currentQ?.question_type === "true_false" ? (
                        currentQ?.options?.map((option, idx) => {
                          const optionLetter = String.fromCharCode(65 + idx);
                          const isSelected =
                            answers[currentQ.id] === optionLetter;
                          return (
                            <motion.button
                              key={idx}
                              onClick={() =>
                                handleAnswer(currentQ.id, optionLetter)
                              }
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.99 }}
                              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 relative group ${
                                isSelected
                                  ? "border-[#8B5CF6] bg-[#6366F1]/10 shadow-md shadow-[#8B5CF6]/5"
                                  : "border-[#2a2a3a] bg-[#1a1a2a] hover:border-[#6366F1]/40 hover:bg-[#222232]"
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <div
                                  className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                                    isSelected
                                      ? "bg-[#8B5CF6] text-white"
                                      : "bg-[#2a2a3a] text-slate-500 group-hover:bg-[#3a3a4a] group-hover:text-slate-400"
                                  }`}
                                >
                                  {optionLetter}
                                </div>
                                <span className="text-slate-200 text-[15px] leading-relaxed flex-1">
                                  {option}
                                </span>
                                {isSelected && (
                                  <motion.div
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.15 }}
                                    className="flex-shrink-0"
                                  >
                                    <CheckCircle2 className="w-5 h-5 text-[#8B5CF6]" />
                                  </motion.div>
                                )}
                              </div>
                            </motion.button>
                          );
                        })
                      ) : currentQ?.question_type === "step_based" ? (
                        <StepBasedQuestion
                          question={{
                            id: currentQ.id,
                            text: currentQ.text,
                            steps: currentQ.steps || [],
                            points: currentQ.points || 1,
                          }}
                          onComplete={(stepAnswers) => handleStepComplete(currentQ.id, stepAnswers)}
                        />
                      ) : (
                        <div className="relative">
                          <textarea
                            value={answers[currentQ?.id] || ""}
                            onChange={(e) =>
                              handleAnswer(currentQ.id, e.target.value)
                            }
                            rows={
                              currentQ?.question_type === "long_answer"
                                ? 8
                                : 4
                            }
                            placeholder="Type your answer here..."
                            className="w-full p-4 rounded-xl border-2 border-[#2a2a3a] bg-[#1a1a2a] focus:border-[#6366F1] focus:bg-[#222232] focus:outline-none text-slate-100 placeholder-slate-500 resize-none transition-all duration-200 text-[15px] leading-relaxed"
                          />
                          <div className="absolute bottom-3 right-3 text-xs text-slate-500">
                            {currentQ?.question_type === "short_answer"
                              ? "Short answer"
                              : "Long answer"}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                {/* Navigation */}
                <div className="flex flex-wrap items-center justify-center gap-2 sm:flex-nowrap sm:justify-between sm:gap-4">
                  <button
                    onClick={prevQuestion}
                    disabled={isFirst}
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-xl border-2 border-[#2a2a3a] bg-[#1a1a2a] text-slate-300 hover:bg-[#222232] hover:border-[#6366F1]/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 font-medium text-sm sm:text-base"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-2 sm:gap-4">
                    <span className="text-xs sm:text-sm text-slate-500">
                      {currentQuestion + 1} of {totalQuestions}
                    </span>
                    {isLast ? (
                      <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold shadow-lg shadow-emerald-600/20 hover:brightness-110 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base"
                      >
                        <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                        {isSubmitting ? (
                          <span className="flex items-center gap-1.5 sm:gap-2">
                            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span className="hidden sm:inline">Submitting...</span>
                          </span>
                        ) : (
                          "Submit Quiz"
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={nextQuestion}
                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-bold shadow-lg shadow-indigo-500/25 hover:brightness-110 transition-all duration-200 text-sm sm:text-base"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Panel */}
              <div className="lg:col-span-1">
                <div className="space-y-4">
                  {/* Question Palette */}
                  <div className="rounded-2xl border border-[#6366F1]/10 bg-[#11111a] p-5 shadow-xl shadow-black/20">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Question Palette
                      </h3>
                      <span className="text-xs text-slate-500 font-medium px-2.5 py-1 rounded-lg bg-[#1a1a2a] border border-[#2a2a3a]">
                        {answeredCount}/{totalQuestions}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {questions.map((q, idx) => {
                        const isCurrent = currentQuestion === idx;
                        const isAnswered = answers[q.id] !== undefined;
                        const isFlaggedQ = flaggedQuestions.has(q.id);
                        return (
                          <motion.button
                            key={q.id}
                            onClick={() => setCurrentQuestion(idx)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`relative w-full aspect-square rounded-xl font-bold text-sm transition-all duration-200 ${
                              isCurrent
                                ? "bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30 ring-2 ring-[#8B5CF6]/50"
                                : isAnswered
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : isFlaggedQ
                                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                : "bg-[#1a1a2a] text-slate-500 border border-[#2a2a3a] hover:border-[#6366F1]/40 hover:text-slate-300"
                            }`}
                          >
                            {idx + 1}
                            {isAnswered && !isCurrent && (
                              <CheckCircle className="absolute -top-0.5 -right-0.5 w-3 h-3 text-emerald-400" />
                            )}
                            {isFlaggedQ && !isCurrent && (
                              <Flag className="absolute -top-0.5 -right-0.5 w-3 h-3 text-amber-400" />
                            )}
                          </motion.button>
                        );
                      })}
                    </div>

                    {/* Legend */}
                    <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                      <div className="flex items-center gap-2 text-slate-400">
                        <div className="w-4 h-4 rounded-md bg-[#6366F1] flex-shrink-0" />
                        <span>Current</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400">
                        <div className="w-4 h-4 rounded-md bg-emerald-500/15 border border-emerald-500/30 flex-shrink-0" />
                        <span>Answered</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400">
                        <div className="w-4 h-4 rounded-md bg-amber-500/15 border border-amber-500/30 flex-shrink-0" />
                        <span>Flagged</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400">
                        <div className="w-4 h-4 rounded-md bg-[#1a1a2a] border border-[#2a2a3a] flex-shrink-0" />
                        <span>Not seen</span>
                      </div>
                    </div>
                  </div>

                  {/* Mark for Review */}
                  <div className="rounded-2xl border border-[#6366F1]/10 bg-[#11111a] p-4 shadow-xl shadow-black/20">
                    <button
                      onClick={() => toggleFlag(currentQ?.id)}
                      className={`w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border-2 transition-all duration-200 font-medium text-sm ${
                        isFlagged
                          ? "border-amber-500/50 bg-amber-500/10 text-amber-300"
                          : "border-[#2a2a3a] bg-[#1a1a2a] text-slate-400 hover:border-amber-500/40 hover:text-amber-300"
                      }`}
                    >
                      <Flag className={`w-4 h-4 ${isFlagged ? "fill-amber-400" : ""}`} />
                      {isFlagged ? "Flagged for Review" : "Mark for Review"}
                    </button>
                  </div>

                  {/* Progress */}
                  <div className="rounded-2xl border border-[#6366F1]/10 bg-[#11111a] p-5 shadow-xl shadow-black/20">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-slate-400 font-medium">Progress</span>
                      <span className={`text-sm font-bold bg-gradient-to-r ${getProgressColor()} bg-clip-text text-transparent`}>
                        {getProgressPercentage()}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#1a1a2a] rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full bg-gradient-to-r ${getProgressColor()} shadow-lg`}
                        initial={{ width: 0 }}
                        animate={{ width: `${getProgressPercentage()}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
                      <span>{answeredCount} answered</span>
                      <span>{totalQuestions - answeredCount} remaining</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
