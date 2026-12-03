"use client"

import { Suspense } from "react"
import { useNavigationProgress } from "@/components/progress-bar/use-navigation-progress"

function ProgressBarInner() {
  const { progress, isVisible } = useNavigationProgress()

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
