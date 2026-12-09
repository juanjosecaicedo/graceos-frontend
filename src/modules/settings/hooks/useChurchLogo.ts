"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import type { UseFormReturn } from "react-hook-form"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"
import { useSettings } from "@/context/settings-context"
import { settingsKeys } from "../types/settings-keys"
import type { ChurchSettingsFormData } from "../validations"

/** Uploads or removes the app logo right away; it is not part of the section's save. */
export function useChurchLogo(form: UseFormReturn<ChurchSettingsFormData>) {
  const { t } = useTranslation()
  const { refreshSettings } = useSettings()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)

  const run = async (request: () => Promise<Response>) => {
    setBusy(true)
    try {
      const response = await request()
      const payload = await response.json()
      if (!response.ok) throw new Error(payload?.message || t("common.unknown_error"))

      form.resetField("app_logo", { defaultValue: payload?.data?.url ?? "" })
      await queryClient.invalidateQueries({ queryKey: settingsKeys.church() })
      await refreshSettings()
      toast.success(t("settings.messages.save_success"), { description: t("settings.messages.church_updated") })
    } catch (error) {
      toast.error(t("settings.messages.save_error"), {
        description: error instanceof Error ? error.message : t("common.unknown_error"),
      })
    } finally {
      setBusy(false)
    }
  }

  const upload = (file: File) => {
    const body = new FormData()
    body.append("logo", file)
    return run(() => fetch("/api/settings/logo", { method: "POST", body }))
  }

  const remove = () => run(() => fetch("/api/settings/logo", { method: "DELETE" }))

  return { busy, upload, remove }
}
