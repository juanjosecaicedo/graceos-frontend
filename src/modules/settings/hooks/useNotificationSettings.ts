"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { SettingApi } from "@/lib/setting-api"
import { NOTIFICATIONS_DEFAULT_VALUES, NOTIFICATIONS_SETTINGS_KEYS, NotificationSettings } from "../types"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"

export function useNotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings>(NOTIFICATIONS_DEFAULT_VALUES)

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.notifications(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(NOTIFICATIONS_SETTINGS_KEYS)
      return data as NotificationSettings
    },
  })

  const [prevData, setPrevData] = useState(data)
  if (data && data !== prevData) {
    setPrevData(data)
    setSettings(data)
  }

  const saveMutation = useSaveSettings<NotificationSettings>(settingsKeys.notifications(), "settings.messages.notifications_updated")

  const onSave = async () => {
    await saveMutation.mutateAsync(settings)
  }

  return { settings, onChange: setSettings, onSave, isLoading }
}
