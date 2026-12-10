"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { NOTIFICATIONS_DEFAULT_VALUES, NOTIFICATIONS_SETTINGS_KEYS, NotificationsFormData, notificationsSchema } from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"
import { mergeSettingValues } from "../utils/merge-setting-values"

export function useNotificationSettings() {
  const form = useForm<NotificationsFormData>({
    resolver: zodResolver(notificationsSchema()),
    defaultValues: NOTIFICATIONS_DEFAULT_VALUES,
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.notifications(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(NOTIFICATIONS_SETTINGS_KEYS)
      return data as Partial<NotificationsFormData>
    },
  })

  useEffect(() => {
    if (!data) return
    form.reset(mergeSettingValues(NOTIFICATIONS_DEFAULT_VALUES, data))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<NotificationsFormData>(settingsKeys.notifications(), "settings.messages.notifications_updated")

  const onSubmit = async (formData: NotificationsFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
