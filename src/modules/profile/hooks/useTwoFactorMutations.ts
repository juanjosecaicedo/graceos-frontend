"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { BaseApi, ApiRequestError } from "@/lib/api/baseApi"
import { authKeys } from "@/lib/cache/auth-keys"
import { profileKeys } from "@/lib/cache/profile-keys"
import { useTranslation } from "@/context/i18n-context"
import type {
  ConfirmTwoFactorData,
  DisableTwoFactorData,
  RegenerateRecoveryCodesData,
  TwoFactorConfirmResponse,
  TwoFactorDisableResponse,
  TwoFactorRecoveryCodesResponse,
  TwoFactorSetupResponse,
} from "@/types/profile"

class TwoFactorApi extends BaseApi {
  setup() {
    return this.request<TwoFactorSetupResponse>("/2fa/setup", {
      method: "POST",
    })
  }

  confirm(data: ConfirmTwoFactorData) {
    return this.request<TwoFactorConfirmResponse>("/2fa/confirm", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  disable(data: DisableTwoFactorData) {
    return this.request<TwoFactorDisableResponse>("/2fa/disable", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  regenerateRecoveryCodes(data: RegenerateRecoveryCodesData) {
    return this.request<TwoFactorRecoveryCodesResponse>("/2fa/recovery-codes", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }
}

const twoFactorApi = new TwoFactorApi("/api")

export function extractFirstFieldError(error: unknown): string | undefined {
  if (error instanceof ApiRequestError && error.details && typeof error.details === "object") {
    const details = error.details as Record<string, unknown>
    if (details.errors && typeof details.errors === "object") {
      const values = Object.values(details.errors as Record<string, unknown>).flat()
      const first = values[0]
      if (typeof first === "string") return first
    }
    if (typeof details.message === "string") return details.message
  }
  if (error instanceof Error) return error.message
  return undefined
}

export const useTwoFactorMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const invalidateUserState = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: profileKeys.detail() }),
      queryClient.invalidateQueries({ queryKey: authKeys.me() }),
    ])
  }

  const setupTwoFactor = useMutation({
    mutationFn: () => twoFactorApi.setup(),
    onError: (error: Error) => {
      toast.error(t("two_factor.messages.setup_error"), {
        position: "top-right",
        description: extractFirstFieldError(error),
      })
    },
  })

  const confirmTwoFactor = useMutation({
    mutationFn: (data: ConfirmTwoFactorData) => twoFactorApi.confirm(data),
    onSuccess: async () => {
      await invalidateUserState()
      toast.success(t("two_factor.messages.enabled_success"), {
        position: "top-right",
      })
    },
  })

  const disableTwoFactor = useMutation({
    mutationFn: (data: DisableTwoFactorData) => twoFactorApi.disable(data),
    onSuccess: async () => {
      await invalidateUserState()
      toast.success(t("two_factor.messages.disabled_success"), {
        position: "top-right",
      })
    },
  })

  const regenerateRecoveryCodes = useMutation({
    mutationFn: (data: RegenerateRecoveryCodesData) =>
      twoFactorApi.regenerateRecoveryCodes(data),
    onSuccess: () => {
      toast.success(t("two_factor.messages.regenerated_success"), {
        position: "top-right",
      })
    },
  })

  return {
    setupTwoFactor,
    confirmTwoFactor,
    disableTwoFactor,
    regenerateRecoveryCodes,
  }
}

