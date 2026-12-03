import { useEffect, useRef } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { NAVIGATION_START_EVENT, toRouteKey } from "./navigation-event"
import { useProgress } from "./use-progress"

/** Conecta la barra con el inicio y el fin de las navegaciones. */
export function useNavigationProgress() {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const { progress, isVisible, start, complete } = useProgress()
  const currentRoute = useRef(toRouteKey(pathname, search))

  // La ruta cambió: la página nueva ya está en pantalla
  useEffect(() => {
    currentRoute.current = toRouteKey(pathname, search)
    complete()
  }, [pathname, search, complete])

  useEffect(() => {
    const handleStart = (event: Event) => {
      const url = new URL((event as CustomEvent<string>).detail, window.location.href)
      if (toRouteKey(url.pathname, url.search) !== currentRoute.current) start()
    }
    window.addEventListener(NAVIGATION_START_EVENT, handleStart)
    return () => window.removeEventListener(NAVIGATION_START_EVENT, handleStart)
  }, [start])

  return { progress, isVisible }
}
