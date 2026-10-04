import { useEffect, useState } from 'react'

/**
 * Viewport width at (or below) which QuizGenius asks mobile users to continue on a
 * laptop or desktop. Matches the 768px breakpoint the design system already uses for
 * its responsive rules, so this layer stays in step with the existing CSS.
 */
export const MOBILE_BREAKPOINT_PX = 768

/** Route that shows the "works best on desktop" notice to signed-in mobile users. */
export const MOBILE_NOTICE_PATH = '/mobile-notice'

const mobileMediaQuery = `(max-width: ${MOBILE_BREAKPOINT_PX}px)`

/**
 * One-shot viewport check for callers outside React (e.g. a redirect right after a
 * successful sign-in). Prefer {@link useMobileViewport} inside components so the answer
 * stays correct when the device rotates or the window is resized.
 */
export function isMobileViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia(mobileMediaQuery).matches
}

/**
 * Tracks whether the viewport is mobile-sized, updating on resize/rotation.
 *
 * This only ever *reads* the viewport: it never touches the session, so a desktop or
 * laptop browser behaves exactly as it did before this hook existed.
 */
export function useMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(isMobileViewport)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return

    const query = window.matchMedia(mobileMediaQuery)
    const sync = () => setIsMobile(query.matches)

    // The window may have been resized between the first render and this effect.
    sync()

    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', sync)
      return () => query.removeEventListener('change', sync)
    }

    // Safari < 14 only supports the deprecated listener pair.
    query.addListener(sync)
    return () => query.removeListener(sync)
  }, [])

  return isMobile
}