"use client"

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { useTranslation } from "@/context/i18n-context"
import { useSettings } from "@/context/settings-context"
import { SettingApi } from "@/lib/setting-api"

/**
 * Persists a slice of settings to Laravel, refreshes the global settings
 * context, invalidates the domain's own query and shows toast feedback.
 * Shared by every settings domain hook to avoid repeating the same
 * save/refresh/toast boilerplate per tab.
 */
export function useSaveSettings<TData extends Record<string, unknown>>(
  queryKey: QueryKey,
  successDescriptionKey: string,
  onSuccessData?: (data: TData) => void,
) {
  const { t } = useTranslation()
  const { toast } = useToast()
  const { refreshSettings } = useSettings()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: TData) => SettingApi.setMultiple(data),
    onSuccess: async (_result, submittedData) => {
      onSuccessData?.(submittedData)
      await queryClient.invalidateQueries({ queryKey })
      await refreshSettings()
      toast({ title: t("settings.messages.save_success"), description: t(successDescriptionKey) })
    },
    onError: (error: unknown) => {
      toast({
        title: t("settings.messages.save_error"),
        description: error instanceof Error ? error.message : t("common.unknown_error"),
        variant: "destructive",
      })
    },
  })
}
