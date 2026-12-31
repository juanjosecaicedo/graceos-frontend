import { CHURCH_UNSCOPED_PAGES } from "@/lib/church-scope/constants"

// Filtros que apuntan a registros de una sede concreta, más la paginación.
const STALE_PARAMS = ["church_id", "churchId", "church", "page", "series", "folder", "folder_id", "member_id", "service_id", "team_id"]

export const withoutLocale = (pathname: string) => pathname.replace(/^\/(es|en)(?=\/|$)/, "") || "/"

export const isUnscopedPage = (pathname: string) => CHURCH_UNSCOPED_PAGES.test(withoutLocale(pathname))

/**
 * Destino tras cambiar de sede: un detalle o edición vuelve al listado (el
 * registro puede ser de otra sede) y se limpian los filtros que ya no valen.
 * `null` si no hay que navegar.
 */
export function urlAfterChurchChange(pathname: string, search: string, next?: number) {
  if (isUnscopedPage(pathname)) return null

  const record = next ? pathname.match(/^(.*?)\/\d+(\/.*)?$/) : null
  if (record) return record[1]

  const params = new URLSearchParams(search)
  STALE_PARAMS.forEach((param) => params.delete(param))
  const query = params.toString()
  const url = query ? `${pathname}?${query}` : pathname

  return url === `${pathname}${search}` ? null : url
}
