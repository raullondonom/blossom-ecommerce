import { useEffect, useState } from 'react'

/**
 * Starts a request when the page opens, and again when the request or the reason to repeat it changes.
 * It cancels the previous request, and returns how to try again.
 */
export function useRequest(start: () => { abort: () => void }, reason?: unknown) {
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const request = start()
    return () => request.abort()
  }, [start, reason, attempt])

  return () => setAttempt((current) => current + 1)
}
