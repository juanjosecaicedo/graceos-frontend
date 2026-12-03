import { useCallback, useEffect, useRef, useState } from "react"

const SAFETY_TIMEOUT_MS = 8000

const nextStep = (value: number) => {
  if (value >= 88) return value
  if (value >= 70) return value + 1.5
  return value + (value >= 50 ? 3 : 6)
}

/** Estado visual de la barra: arranque, avance simulado y cierre. */
export function useProgress() {
  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const isActive = useRef(false)

  // clearTimeout también cancela los ids creados con setInterval
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const complete = useCallback(() => {
    clearTimers()
    if (!isActive.current) return
    isActive.current = false
    setProgress(100)
    timers.current.push(
      setTimeout(() => setIsVisible(false), 200),
      setTimeout(() => setProgress(0), 500)
    )
  }, [clearTimers])

  const start = useCallback(() => {
    clearTimers()
    // Diferido: si la página llega antes, complete() lo cancela
    timers.current.push(
      setTimeout(() => {
        isActive.current = true
        setIsVisible(true)
        setProgress((prev) => (prev > 0 && prev < 85 ? prev : 25))
        timers.current.push(
          setInterval(() => setProgress(nextStep), 150),
          setTimeout(complete, SAFETY_TIMEOUT_MS)
        )
      }, 0)
    )
  }, [clearTimers, complete])

  useEffect(() => clearTimers, [clearTimers])

  return { progress, isVisible, start, complete }
}
