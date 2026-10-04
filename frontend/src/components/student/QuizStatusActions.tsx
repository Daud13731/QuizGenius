import { Link } from 'react-router-dom'
import { CheckCircle2, Eye, Play } from 'lucide-react'

/**
 * The saved result of a completed attempt, so "View Result" always opens the
 * real stored attempt rather than anything derived in the browser.
 */
export function quizResultHref(quizId: number, attemptId: number): string {
  return `/quiz/${quizId}/results?attempt_id=${attemptId}`
}

/**
 * Actions for a quiz the student has already completed.
 *
 * The quiz stays visible so the student keeps their course quiz history, but it
 * cannot be started again: "Already Attempted" is inert status styling (not a
 * button, no link, no request) and only "View Result" is actionable.
 */
export function CompletedQuizActions({
  quizId,
  attemptId,
}: {
  quizId: number
  attemptId: number
}) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <button
        type="button"
        disabled
        aria-disabled="true"
        title="You already completed this quiz"
        className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 px-5 py-2.5 text-sm font-semibold text-[#6EE7B7]"
      >
        <CheckCircle2 className="w-4 h-4" />
        Already Attempted
      </button>
      <Link
        to={quizResultHref(quizId, attemptId)}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#6366F1]/25 bg-[#6366F1]/10 px-5 py-2.5 text-sm font-semibold text-[#A5B4FC] transition-colors duration-200 hover:border-[#6366F1]/40 hover:bg-[#6366F1]/20"
      >
        <Eye className="w-4 h-4" />
        View Result
      </Link>
    </div>
  )
}

/**
 * Actions for a quiz the student has not completed yet: one start entry point,
 * shared so every quiz list looks and behaves the same.
 */
export function StartQuizLink({ quizId }: { quizId: number }) {
  return (
    <Link
      to={`/quiz/${quizId}`}
      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 hover:-translate-y-0.5"
    >
      <Play className="w-4 h-4" />
      Start Quiz
    </Link>
  )
}

/**
 * Chooses the row actions from the student's real completion status.
 * Keep rendering this while the status is loading so a completed quiz is never
 * briefly shown with a start button.
 */
export function QuizStatusActions({
  quizId,
  attemptId,
}: {
  quizId: number
  /** The student's completed attempt, or undefined when they have not finished it. */
  attemptId?: number
}) {
  if (attemptId === undefined) return <StartQuizLink quizId={quizId} />
  return <CompletedQuizActions quizId={quizId} attemptId={attemptId} />
}