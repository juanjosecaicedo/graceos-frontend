"use client"

import { useSyncExternalStore } from "react"

interface HydrationBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

function subscribe() {
  return () => {}
}

export function HydrationBoundary({ children, fallback }: HydrationBoundaryProps) {
  const isHydrated = useSyncExternalStore(subscribe, () => true, () => false)

  if (!isHydrated) {
    return fallback || null
  }

  return <>{children}</>
}