"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { authKeys } from "@/lib/cache/auth-keys"
import { profileKeys } from "@/lib/cache/profile-keys"
import { BaseApi } from "@/lib/api/baseApi"
import type { UpdateProfileData, ChangePasswordData } from "@/types/profile"
import { useTranslation } from "@/context/i18n-context"

class ProfileApi extends BaseApi {
  updateProfile(data: UpdateProfileData) {
    return this.request("/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  changePassword(data: ChangePasswordData) {
    return this.request("/profile/password", {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  revokeSession(tokenId: number) {
    return this.request(`/profile/sessions/${tokenId}`, { method: "DELETE" })
  }

  revokeAllSessions() {
    return this.request("/profile/sessions", { method: "DELETE" })
  }

  deleteAccount() {
    return this.request("/profile", { method: "DELETE" })
  }
}

const profileApi = new ProfileApi("/api")

export const useProfileMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const updateProfile = useMutation({
    mutationFn: (data: UpdateProfileData) => profileApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.me() })
      toast.success(t("profile.messages.update_success"), { position: "top-right" })
    },
    onError: (error: Error) => {
      toast.error(t("profile.messages.update_error"), {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const changePassword = useMutation({
    mutationFn: (data: ChangePasswordData) => profileApi.changePassword(data),
    onSuccess: () => {
      toast.success(t("profile.messages.password_change_success"), { position: "top-right" })
    },
    onError: (error: Error) => {
      toast.error(t("profile.messages.password_change_error"), {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const revokeSession = useMutation({
    mutationFn: (tokenId: number) => profileApi.revokeSession(tokenId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.sessions() })
      toast.success(t("profile.messages.logout_success"), { position: "top-right" })
    },
    onError: (error: Error) => {
      toast.error(t("profile.messages.logout_error"), {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const revokeAllSessions = useMutation({
    mutationFn: () => profileApi.revokeAllSessions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.sessions() })
      toast.success(t("profile.messages.logout_all_success"), { position: "top-right" })
    },
    onError: (error: Error) => {
      toast.error(t("profile.messages.logout_all_error"), {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const deleteAccount = useMutation({
    mutationFn: () => profileApi.deleteAccount(),
    onSuccess: () => {
      toast.success(t("profile.messages.deactivate_success"), { position: "top-right" })
    },
    onError: (error: Error) => {
      toast.error(t("profile.messages.deactivate_error"), {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  return {
    updateProfile,
    changePassword,
    revokeSession,
    revokeAllSessions,
    deleteAccount,
  }
}
