import { NAVIGATION_START_EVENT } from "@/components/progress-bar/navigation-event"

/** Next lo invoca al iniciar cada navegación (Link, router.push, atrás/adelante). */
export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent<string>(NAVIGATION_START_EVENT, { detail: url }))
}
