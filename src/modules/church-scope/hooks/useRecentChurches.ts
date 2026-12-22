import { useMemo, useState } from "react"
import type { UserChurch } from "@/modules/dashboard/types/scope"
import { readRecentChurchIds } from "../lib/recents"

/** Sedes recientes que el usuario aún tiene asignadas. Se leen una vez al montar. */
export function useRecentChurches(churches: UserChurch[]) {
  const [ids] = useState(() => (typeof window === "undefined" ? [] : readRecentChurchIds()))

  return useMemo(
    () => ids.map((id) => churches.find((church) => church.id === id)).filter((church): church is UserChurch => Boolean(church)),
    [ids, churches],
  )
}
