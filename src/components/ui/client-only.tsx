"use client"

import {ReactNode, useSyncExternalStore} from "react"

interface ClientOnlyProps {
  children: ReactNode
  fallback?: ReactNode
}

function subscribe() {
  return () => {}
}

export function ClientOnly({children, fallback = null}: ClientOnlyProps) {
  const hasMounted = useSyncExternalStore(subscribe, () => true, () => false)

  if (!hasMounted) {
    return <>{fallback}</>
  }

  return <div suppressHydrationWarning>{children}</div>
}