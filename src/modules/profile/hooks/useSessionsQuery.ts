"use client"

import { useQuery } from "@tanstack/react-query"
import { profileKeys } from "@/lib/cache/profile-keys"
import { BaseApi } from "@/lib/api/baseApi"
import type { SessionsResponse } from "@/types/profile"

class ProfileApi extends BaseApi {
  getSessions() {
    return this.request<SessionsResponse>("/profile/sessions")
  }
}

const profileApi = new ProfileApi("/api")

export const useSessionsQuery = () => {
  return useQuery({
    queryKey: profileKeys.sessions(),
    queryFn: () => profileApi.getSessions(),
    staleTime: 1000 * 30,
  })
}
