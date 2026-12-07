import type { UserChurches } from "@/modules/dashboard/types/scope"

/** Estado de sede según las sedes accesibles y la guardada. `churchId` vacío = todas. */
export function resolveScope(data: UserChurches | undefined, stored: number | undefined, isPending: boolean) {
  const churches = data?.data ?? []
  const only = churches.length === 1 ? churches[0] : undefined
  const church = only ?? churches.find((item) => item.id === stored)
  const isStale = Boolean(data && stored && !churches.some((item) => item.id === stored))

  return {
    church,
    churchId: church?.id,
    churches,
    meta: data?.meta,
    isLocked: Boolean(only),
    isEmpty: Boolean(data && churches.length === 0),
    isReady: !isPending && !isStale,
    isStale,
  }
}
