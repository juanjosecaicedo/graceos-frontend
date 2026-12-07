import { useCallback, useSyncExternalStore } from "react"

const STORAGE_KEY = "graceos.dashboard.church"
const CHANGE_EVENT = "graceos:dashboard-scope"

const subscribe = (listener: () => void) => {
  window.addEventListener("storage", listener)
  window.addEventListener(CHANGE_EVENT, listener)
  return () => {
    window.removeEventListener("storage", listener)
    window.removeEventListener(CHANGE_EVENT, listener)
  }
}

const read = () => {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || undefined
  } catch {
    return undefined
  }
}

/** Sede elegida en la barra lateral, compartida y persistida. `undefined` = todas. */
export function useDashboardScope() {
  const churchId = useSyncExternalStore(subscribe, read, () => undefined)

  const setChurchId = useCallback((next?: number) => {
    try {
      if (next) localStorage.setItem(STORAGE_KEY, String(next))
      else localStorage.removeItem(STORAGE_KEY)
      window.dispatchEvent(new Event(CHANGE_EVENT))
    } catch {
      // almacenamiento no disponible
    }
  }, [])

  return { churchId, setChurchId }
}
