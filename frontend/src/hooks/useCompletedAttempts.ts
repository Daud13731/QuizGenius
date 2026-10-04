import { useCallback, useEffect, useState } from 'react'
import { api } from '../utils/api'

/**
 * quiz id -> attempt id, for quizzes the authenticated student has completed.
 */
export type CompletedAttempts = Map<number, number>

/** Shared empty value so an unread attempt history never hands out a mutable map. */
const NO_ATTEMPTS: CompletedAttempts = new Map()

export interface CompletedAttemptsState {
  /** Completed quizzes by quiz id, mapped to the attempt to show the result for. */
  completedAttempts: CompletedAttempts
  /** True until the attempt history has actually been read. */
  loading: boolean
  /** True when the attempt history could not be read, so status is unknown. */
  unavailable: boolean
  /** Re-reads the student's attempt history from the backend. */
  reload: () => Promise<void>
}

/**
 * Reads the signed-in student's real completed attempts.
 *
 * This is the single source of truth for "has this student finished this quiz",
 * shared by every page that lists quizzes for a student, so Available Quizzes and
 * Course -> Quizzes can never disagree about the same quiz.
 *
 * GET /student/results is already scoped to the current user on the server and
 * only returns rows for submitted, completed attempts (`is_completed`), so it
 * cannot report another student's attempts and cannot count simply opening a
 * quiz, viewing a result or reloading the page. Nothing is cached in
 * localStorage and the client never sends a student id, so the status stays
 * correct after a refresh, on another device and after a fresh login.
 *
 * Pass `enabled: false` to defer the request until the caller needs it (e.g. a
 * tab that is not open yet). While disabled, and while loading, `loading` stays
 * true so a caller never renders a start button while the real status is still
 * unknown.
 */
export function useCompletedAttempts(enabled = true): CompletedAttemptsState {
  const [completedAttempts, setCompletedAttempts] = useState<CompletedAttempts>(NO_ATTEMPTS)
  const [loading, setLoading] = useState(true)
  const [unavailable, setUnavailable] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setUnavailable(false)
    try {
      const response = await api.get('/student/results')
      const results: { id: number; quiz_id: number }[] = response.data?.results || []
      // Rows arrive newest first, so the first hit for a quiz is the attempt to
      // link to when a student has completed the same quiz more than once.
      const byQuiz: CompletedAttempts = new Map()
      results.forEach((result) => {
        if (!byQuiz.has(result.quiz_id)) byQuiz.set(result.quiz_id, result.id)
      })
      setCompletedAttempts(byQuiz)
    } catch {
      // Attempt status stays unknown: quizzes are still listed and startable
      // rather than being blocked on data that could not be read.
      setCompletedAttempts(NO_ATTEMPTS)
      setUnavailable(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    load()
  }, [enabled, load])

  return {
    completedAttempts,
    loading: enabled ? loading : true,
    unavailable: enabled && unavailable,
    reload: load,
  }
}