"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { SettingsLeaveDialog } from "../components/layout/settings-leave-dialog"

interface UnsavedContextValue {
  dirty: boolean
  setDirty: (dirty: boolean) => void
  /** Runs `action` now, or after the user confirms leaving when there are unsaved changes. */
  confirmLeave: (action: () => void) => void
}

const UnsavedContext = createContext<UnsavedContextValue | null>(null)

export function SettingsUnsavedProvider({ children }: { children: ReactNode }) {
  const [dirty, setDirty] = useState(false)
  const [pending, setPending] = useState<(() => void) | null>(null)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  const confirmLeave = useCallback((action: () => void) => {
    if (dirty) setPending(() => action)
    else action()
  }, [dirty])

  const value = useMemo(() => ({ dirty, setDirty, confirmLeave }), [dirty, confirmLeave])

  return (
    <UnsavedContext.Provider value={value}>
      {children}
      <SettingsLeaveDialog
        open={pending !== null}
        onStay={() => setPending(null)}
        onLeave={() => {
          const action = pending
          setPending(null)
          setDirty(false)
          action?.()
        }}
      />
    </UnsavedContext.Provider>
  )
}

export function useSettingsUnsaved() {
  const ctx = useContext(UnsavedContext)
  if (!ctx) throw new Error("useSettingsUnsaved must be used inside SettingsUnsavedProvider")
  return ctx
}

/** Keeps the shared unsaved flag in sync with one section's form. */
export function useReportUnsaved(dirty: boolean) {
  const { setDirty } = useSettingsUnsaved()
  useEffect(() => {
    setDirty(dirty)
    return () => setDirty(false)
  }, [dirty, setDirty])
}
