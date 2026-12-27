/** Longest wait: a busy page still gets there */
const MAX_WAIT_MS = 1500
/** Safari has no idle callbacks: about the time the first screen takes to come in */
const FALLBACK_DELAY_MS = 700

/**
 * Runs work nobody is waiting for once the browser has nothing better to do, so it does not
 * stop the entrance of the page. Returns a function that calls it off.
 */
export function whenIdle(work: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(work, { timeout: MAX_WAIT_MS })
    return () => window.cancelIdleCallback(id)
  }

  const id = window.setTimeout(work, FALLBACK_DELAY_MS)
  return () => window.clearTimeout(id)
}
