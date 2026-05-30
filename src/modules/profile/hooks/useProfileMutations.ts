"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { authKeys } from "@/lib/cache/auth-keys"
import { profileKeys } from "@/lib/cache/profile-keys"
import { BaseApi } from "@/lib/api/baseApi"
import type { UpdateProfileData, ChangePasswordData } from "@/types/profile"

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

  const updateProfile = useMutation({
    mutationFn: (data: UpdateProfileData) => profileApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.me() })
      toast.success("Perfil actualizado exitosamente.", { position: "top-right" })
    },
    onError: (error: any) => {
      toast.error("Error al actualizar el perfil", {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const changePassword = useMutation({
    mutationFn: (data: ChangePasswordData) => profileApi.changePassword(data),
    onSuccess: () => {
      toast.success("Contraseña cambiada exitosamente.", { position: "top-right" })
    },
    onError: (error: any) => {
      toast.error("Error al cambiar la contraseña", {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const revokeSession = useMutation({
    mutationFn: (tokenId: number) => profileApi.revokeSession(tokenId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.sessions() })
      toast.success("Sesión cerrada exitosamente.", { position: "top-right" })
    },
    onError: (error: any) => {
      toast.error("Error al cerrar la sesión", {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const revokeAllSessions = useMutation({
    mutationFn: () => profileApi.revokeAllSessions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.sessions() })
      toast.success("Todas las sesiones han sido cerradas.", { position: "top-right" })
    },
    onError: (error: any) => {
      toast.error("Error al cerrar las sesiones", {
        position: "top-right",
        description: error?.message,
      })
    },
  })

  const deleteAccount = useMutation({
    mutationFn: () => profileApi.deleteAccount(),
    onSuccess: () => {
      toast.success("Cuenta desactivada.", { position: "top-right" })
    },
    onError: (error: any) => {
      toast.error("Error al desactivar la cuenta", {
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
