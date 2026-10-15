"use client"

import { useQuery } from "@tanstack/react-query"
import { profileKeys } from "@/lib/cache/profile-keys"
import { BaseApi } from "@/lib/api/baseApi"
import type { ProfileResponse, ProfileAttributes } from "@/types/profile"

class ProfileApi extends BaseApi {
  getProfile() {
    return this.request<ProfileResponse>("/profile")
  }
}

const profileApi = new ProfileApi("/api")

export const useProfileQuery = () => {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: () => profileApi.getProfile(),
    staleTime: 1000 * 60 * 2,
    select: (res): ProfileAttributes => res.data.attributes,
  })
}
