"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { useTranslation } from "@/context/i18n-context"
import { dashboardSettingsSchema } from "@/modules/dashboard/validations"
import type { DashboardSettingsFormData } from "@/modules/dashboard/types"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"

const DASHBOARD_SETTINGS_KEYS = ['enable_income_widget', 'enable_expense_widget', 'enable_donation_widget']

const DASHBOARD_DEFAULT_VALUES: DashboardSettingsFormData = {
  enable_income_widget: true,
  enable_expense_widget: true,
  enable_donation_widget: true,
}

/** Bridges the settings page to the dashboard module's own schema/types. */
export function useDashboardSettingsForm() {
  const { t } = useTranslation()

  const form = useForm<DashboardSettingsFormData>({
    resolver: zodResolver(dashboardSettingsSchema(t)),
    defaultValues: DASHBOARD_DEFAULT_VALUES,
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.dashboard(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(DASHBOARD_SETTINGS_KEYS)
      return data as Partial<DashboardSettingsFormData>
    },
  })

  useEffect(() => {
    if (!data) return
    form.reset({
      enable_income_widget: data.enable_income_widget ?? true,
      enable_expense_widget: data.enable_expense_widget ?? true,
      enable_donation_widget: data.enable_donation_widget ?? true,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<DashboardSettingsFormData>(settingsKeys.dashboard(), "settings.messages.dashboard_updated")

  const onSubmit = async (formData: DashboardSettingsFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
