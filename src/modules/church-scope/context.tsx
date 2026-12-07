"use client"

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useUserChurches } from "@/modules/dashboard/hooks/useDashboardData"
import { resetChurchQueries } from "./lib/cache"
import { urlAfterChurchChange } from "./lib/navigation"
import { onExternalChange, readChurchId, subscribeChurchId, writeChurchId } from "./lib/store"
import { resolveScope } from "./lib/resolve"

type ChurchScope = ReturnType<typeof resolveScope> & { setChurchId: (next?: number) => void }

const ChurchScopeContext = createContext<ChurchScope | null>(null)

export function ChurchScopeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const router = useRouter()
  const pathname = usePathname()
  const stored = useSyncExternalStore(subscribeChurchId, readChurchId, () => undefined)
  const { data, isPending } = useUserChurches()
  const scope = resolveScope(data, stored, isPending)

  // Una sede guardada que ya no está asignada se descarta sola.
  useEffect(() => {
    if (scope.isStale) writeChurchId(undefined)
  }, [scope.isStale])

  useEffect(() => onExternalChange(() => resetChurchQueries(queryClient)), [queryClient])

  const setChurchId = (next?: number) => {
    if (next === stored) return
    const url = urlAfterChurchChange(pathname, window.location.search, next)
    writeChurchId(next, () => resetChurchQueries(queryClient))
    if (url) router.replace(url)
  }

  return <ChurchScopeContext.Provider value={{ ...scope, setChurchId }}>{children}</ChurchScopeContext.Provider>
}

/** `null` fuera del panel (portales públicos), donde no hay contexto de sede. */
export const useOptionalChurchScope = () => useContext(ChurchScopeContext)

export function useChurchScope() {
  const context = useContext(ChurchScopeContext)
  if (!context) throw new Error("useChurchScope must be used within ChurchScopeProvider")
  return context
}
