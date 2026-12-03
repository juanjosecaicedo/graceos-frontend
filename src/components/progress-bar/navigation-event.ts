export const NAVIGATION_START_EVENT = "app:navigation-start"

/** Normaliza una URL a "ruta?query" para poder compararla. */
export function toRouteKey(pathname: string, search: string) {
  return `${pathname}?${new URLSearchParams(search).toString()}`
}
