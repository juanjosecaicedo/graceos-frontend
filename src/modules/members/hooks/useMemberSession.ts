"use client"

import { useCallback, useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { MEMBER_SESSION_EXPIRED, memberAuthApi } from "@/modules/members/api-client/member-auth"
import type { MemberLookupData } from "@/modules/members/types/visitors"

/** Earlier versions kept the member's data here and trusted it as a session. */
function removeUnverifiedSession() {
  localStorage.removeItem("public_member_session")
  document.cookie = "public_member_session=; path=/; max-age=0; SameSite=Lax"
}

/** The signed-in member, as confirmed by the server. */
export function useMemberSession() {
  const [member, setMember] = useState<MemberLookupData | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const queryClient = useQueryClient()

  const forget = useCallback(() => {
    setMember(null)
    // Cached lists belong to the member who just left.
    queryClient.removeQueries({ queryKey: ["public-absences"] })
    queryClient.removeQueries({ queryKey: ["public-appointments"] })
  }, [queryClient])

  useEffect(() => {
    removeUnverifiedSession()
    memberAuthApi
      .me()
      .then((response) => setMember(response.data))
      .catch(() => setMember(null))
      .finally(() => setIsInitializing(false))

    window.addEventListener(MEMBER_SESSION_EXPIRED, forget)
    return () => window.removeEventListener(MEMBER_SESSION_EXPIRED, forget)
  }, [forget])

  const logout = useCallback(async () => {
    await memberAuthApi.logout().catch(() => undefined)
    forget()
  }, [forget])

  return { member, setMember, isInitializing, logout }
}
