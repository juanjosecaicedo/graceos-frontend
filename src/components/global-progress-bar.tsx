"use client"

import React, { useEffect, useState, useRef, Suspense, useCallback } from "react"
import { usePathname, useSearchParams } from "next/navigation"

function ProgressBarInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  const trickleTimerRef = useRef<NodeJS.Timeout | null>(null)
  const completeTimerRef = useRef<NodeJS.Timeout | null>(null)
  const safetyTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentUrlRef = useRef<string>("")

  const clearAllTimers = () => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current)
      trickleTimerRef.current = null
    }
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current)
      completeTimerRef.current = null
    }
    if (safetyTimeoutRef.current) {
      clearTimeout(safetyTimeoutRef.current)
      safetyTimeoutRef.current = null
    }
  }

  // Complete progress bar smoothly
  const completeProgress = useCallback(() => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current)
      trickleTimerRef.current = null
    }
    if (safetyTimeoutRef.current) {
      clearTimeout(safetyTimeoutRef.current)
      safetyTimeoutRef.current = null
    }

    setProgress(100)

    if (completeTimerRef.current) clearTimeout(completeTimerRef.current)
    completeTimerRef.current = setTimeout(() => {
      setIsVisible(false)
      setTimeout(() => {
        setProgress(0)
      }, 300)
    }, 200)
  }, [])

  // Start progress bar
  const startProgress = useCallback(() => {
    clearAllTimers()

    setIsVisible(true)
    setProgress((prev) => (prev > 0 && prev < 85 ? prev : 25))

    // Trickle progress up to 88%
    trickleTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev
        if (prev >= 70) return prev + 1.5
        if (prev >= 50) return prev + 3
        return prev + 6
      })
    }, 150)

    // Safety timeout: never stay stuck for more than 4 seconds
    safetyTimeoutRef.current = setTimeout(() => {
      completeProgress()
    }, 4000)
  }, [completeProgress])

  // Track route changes: whenever pathname or searchParams change, complete the progress bar
  useEffect(() => {
    const fullUrl = `${pathname}?${searchParams.toString()}`

    if (currentUrlRef.current && currentUrlRef.current !== fullUrl) {
      completeProgress()
    }
    currentUrlRef.current = fullUrl
  }, [pathname, searchParams, completeProgress])

  // Intercept navigation triggers
  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest("a")
      if (
        anchor &&
        anchor.href &&
        !anchor.target &&
        !anchor.hasAttribute("download") &&
        anchor.origin === window.location.origin
      ) {
        const targetUrl = new URL(anchor.href)
        const currentUrl = new URL(window.location.href)
        if (targetUrl.pathname !== currentUrl.pathname || targetUrl.search !== currentUrl.search) {
          setTimeout(() => startProgress(), 0)
        }
      }
    }

    const originalPushState = window.history.pushState
    const originalReplaceState = window.history.replaceState

    window.history.pushState = function (...args) {
      const url = args[2]
      if (url && typeof url === "string") {
        const fullCurrent = window.location.pathname + window.location.search
        if (url !== fullCurrent) {
          setTimeout(() => startProgress(), 0)
        }
      }
      return originalPushState.apply(this, args)
    }

    window.history.replaceState = function (...args) {
      const url = args[2]
      if (url && typeof url === "string") {
        const fullCurrent = window.location.pathname + window.location.search
        if (url !== fullCurrent) {
          setTimeout(() => startProgress(), 0)
        }
      }
      return originalReplaceState.apply(this, args)
    }

    const handlePopState = () => {
      setTimeout(() => startProgress(), 0)
    }

    document.addEventListener("click", handleAnchorClick, true)
    window.addEventListener("popstate", handlePopState)

    return () => {
      clearAllTimers()
      document.removeEventListener("click", handleAnchorClick, true)
      window.removeEventListener("popstate", handlePopState)
      window.history.pushState = originalPushState
      window.history.replaceState = originalReplaceState
    }
  }, [startProgress])

  if (!isVisible && progress === 0) return null

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-[99999] pointer-events-none transition-opacity duration-300 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      <div
        className="h-[3px] bg-primary shadow-[0_0_12px_hsl(var(--primary)),0_0_6px_hsl(var(--primary))] transition-all duration-200 ease-out relative"
        style={{ width: `${progress}%` }}
      >
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-r from-transparent to-white/40 dark:to-white/60 animate-pulse" />
      </div>
    </div>
  )
}

export function GlobalProgressBar() {
  return (
    <Suspense fallback={null}>
      <ProgressBarInner />
    </Suspense>
  )
}

export default GlobalProgressBar
