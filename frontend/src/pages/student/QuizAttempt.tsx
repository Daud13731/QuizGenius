import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  CheckCircle,
  Award,
  BookOpen,
  Timer,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../../utils/api";
import toast from "react-hot-toast";
import StepBasedQuestion from "../../components/StepBasedQuestion";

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
  const [quiz, setQuiz] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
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
          if (quizData.time_limit) {
            const t = quizData.time_limit * 60;
            setTimeLeft(t);
            setTotalTime(t);
          }
        }
      } catch (error: any) {
        console.error("Error starting quiz:", error);
        toast.error(error.response?.data?.detail || "Failed to start quiz");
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
    if (percentage < 10) return "text-red-500";
    if (percentage < 25) return "text-amber-500";
    return "text-emerald-500";
  };

  const getTimerBg = () => {
    const percentage = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
    if (percentage < 10) return "from-red-500/20 to-red-600/10 border-red-500/30";
    if (percentage < 25) return "from-amber-500/20 to-amber-600/10 border-amber-500/30";
    return "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30";
  };

  const getProgressPercentage = () => {
    if (totalQuestions === 0) return 0;
    return Math.round((answeredCount / totalQuestions) * 100);
  };

  const getProgressColor = () => {
    const p = getProgressPercentage();
    if (p === 100) return "from-emerald-500 to-teal-500";
    if (p >= 50) return "from-blue-500 to-indigo-500";
    return "from-violet-500 to-purple-500";
  };

  const handleAnswer = (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleStepComplete = (questionId: number, answers: string[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answers }));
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
  const isAnswered = currentQ ? answers[currentQ.id] !== undefined : false;
  const isFlagged = currentQ ? flaggedQuestions.has(currentQ.id) : false;
  const isLast = currentQuestion === totalQuestions - 1;
  const isFirst = currentQuestion === 0;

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
    <div className="min-h-screen bg-slate-900">
      {/* Floating Header with blur */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/student/dashboard"
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-slate-700 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </div>
              <span className="hidden sm:inline text-sm font-medium">Dashboard</span>
            </Link>
            <div className="h-6 w-px bg-slate-700 hidden sm:block" />
            <h1 className="text-sm sm:text-base font-semibold text-white truncate max-w-[200px] sm:max-w-[400px]">
              {quizTitle || "Loading..."}
            </h1>
          </div>

          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${getTimerBg()} border backdrop-blur-sm`}>
            <Timer className={`w-4 h-4 ${getTimerColor()}`} />
            <span className={`text-sm font-bold tracking-wider ${getTimerColor()}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="pt-20 pb-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-4 gap-6">
          {/* Question Area */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.98 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="relative"
              >
                {/* Question Card */}
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 sm:p-8 shadow-2xl shadow-black/20">
                  {/* Question number badge */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30">
                      <span className="text-indigo-400 font-bold text-sm">
                        Q{currentQuestion + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isAnswered && (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs font-medium">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Answered
                        </span>
                      )}
                      {isFlagged && !isAnswered && (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/25 text-amber-400 text-xs font-medium">
                          <Flag className="w-3.5 h-3.5" />
                          Flagged
                        </span>
                      )}
                      {isFlagged && isAnswered && (
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/25 text-amber-400 text-xs font-medium">
                          <Flag className="w-3.5 h-3.5" />
                          Flagged
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Question text */}
                  <h2 className="text-lg sm:text-xl font-semibold text-white mb-8 leading-relaxed">
                    {currentQ?.text}
                  </h2>

                   {/* Answer options */}
                   <div className="space-y-3">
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
                             className={`w-full text-left p-4 sm:p-5 rounded-xl border-2 transition-all duration-200 group relative overflow-hidden ${
                               isSelected
                                 ? "border-indigo-500 bg-indigo-500/15 shadow-lg shadow-indigo-500/10"
                                 : "border-slate-600 bg-slate-700/30 hover:border-indigo-400/50 hover:bg-slate-700/50"
                             }`}
                           >
                             <div className="flex items-center gap-4">
                               <div
                                 className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                                   isSelected
                                     ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/30"
                                     : "bg-slate-600 text-slate-300 group-hover:bg-slate-500"
                                 }`}
                               >
                                 {optionLetter}
                               </div>
                               <span className="text-slate-200 text-[15px] leading-relaxed flex-1">
                                 {option}
                               </span>
                               {isSelected && (
                                 <motion.div
                                   initial={{ scale: 0 }}
                                   animate={{ scale: 1 }}
                                   className="flex-shrink-0"
                                 >
                                   <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                                 </motion.div>
                               )}
                             </div>
                             {isSelected && (
                               <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none" />
                             )}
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
                           className="w-full p-4 sm:p-5 rounded-xl border-2 border-slate-600 bg-slate-700/30 focus:border-indigo-500 focus:bg-slate-700/50 focus:outline-none text-white placeholder-slate-500 resize-none transition-all duration-200 text-[15px] leading-relaxed"
                         />
                         <div className="absolute bottom-3 right-3 text-xs text-slate-500">
                           {currentQ?.question_type === "short_answer"
                             ? "Short answer"
                             : "Long answer"}
                         </div>
                       </div>
                     )}
                   </div>
                </div>

                {/* Navigation */}
                <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
                  <button
                    onClick={prevQuestion}
                    disabled={isFirst}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-slate-600 bg-slate-800/50 text-slate-300 hover:bg-slate-700 hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 font-medium"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-2 text-sm text-slate-500 order-first sm:order-none">
                    <span className="font-medium">
                      {currentQuestion + 1} / {totalQuestions}
                    </span>
                  </div>

                  {!isLast ? (
                    <button
                      onClick={nextQuestion}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all duration-200 font-medium shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30"
                    >
                      Next
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition-all duration-200 font-medium shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Award className="w-5 h-5" />
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Submitting...
                        </span>
                      ) : (
                        "Submit Quiz"
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24 space-y-5">
              {/* Question Palette Card */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-5 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider">
                    Question Palette
                  </h3>
                  <span className="text-xs text-slate-400 font-medium px-2.5 py-1 rounded-lg bg-slate-700/50">
                    {answeredCount}/{totalQuestions}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2 mb-5">
                  {questions.map((q, idx) => {
                    const isCurrent = currentQuestion === idx;
                    const isAnswered = answers[q.id] !== undefined;
                    const isFlagged = flaggedQuestions.has(q.id);
                    return (
                      <motion.button
                        key={idx}
                        onClick={() => setCurrentQuestion(idx)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`relative w-full aspect-square rounded-xl font-bold text-sm transition-all duration-200 ${
                          isCurrent
                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400/50"
                            : isAnswered
                              ? "bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/40"
                              : isFlagged
                                ? "bg-amber-500/20 text-amber-400 border-2 border-amber-500/40"
                                : "bg-slate-700/50 text-slate-400 border-2 border-slate-600 hover:border-slate-500 hover:text-slate-300"
                        }`}
                      >
                        {idx + 1}
                        {isAnswered && !isCurrent && (
                          <CheckCircle className="absolute -top-1 -right-1 w-3.5 h-3.5 text-emerald-400" />
                        )}
                        {isFlagged && !isCurrent && (
                          <Flag className="absolute -top-1 -right-1 w-3 h-3 text-amber-400" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <div className="w-5 h-5 rounded-md bg-indigo-600 flex-shrink-0" />
                    <span>Current</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <div className="w-5 h-5 rounded-md bg-emerald-500/20 border-2 border-emerald-500/40 flex-shrink-0" />
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <div className="w-5 h-5 rounded-md bg-amber-500/20 border-2 border-amber-500/40 flex-shrink-0" />
                    <span>Flagged</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <div className="w-5 h-5 rounded-md bg-slate-700/50 border-2 border-slate-600 flex-shrink-0" />
                    <span>Not seen</span>
                  </div>
                </div>
              </div>

              {/* Flag Card */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-5 shadow-xl shadow-black/20">
                <button
                  onClick={() => toggleFlag(currentQ?.id)}
                  className={`w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border-2 transition-all duration-200 font-medium text-sm ${
                    isFlagged
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-400"
                      : "border-slate-600 bg-slate-700/30 text-slate-300 hover:border-amber-500/40 hover:text-amber-400"
                  }`}
                >
                  <Flag className={`w-4 h-4 ${isFlagged ? "fill-amber-400" : ""}`} />
                  {isFlagged ? "Flagged for Review" : "Mark for Review"}
                </button>
              </div>

              {/* Progress Card */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-5 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-400 font-medium">Progress</span>
                  <span className={`text-sm font-bold bg-gradient-to-r ${getProgressColor()} bg-clip-text text-transparent`}>
                    {getProgressPercentage()}%
                  </span>
                </div>
                <div className="h-3 bg-slate-700/60 rounded-full overflow-hidden">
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
    </div>
  );
}
