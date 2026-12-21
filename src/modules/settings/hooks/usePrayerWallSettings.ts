"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { PRAYER_WALL_DEFAULT_VALUES, PRAYER_WALL_SETTINGS_KEYS, PrayerWallSettingsFormData, prayerWallSchema } from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"
import { mergeSettingValues } from "../utils/merge-setting-values"

export function usePrayerWallSettings() {
  const form = useForm<PrayerWallSettingsFormData>({
    resolver: zodResolver(prayerWallSchema()),
    defaultValues: PRAYER_WALL_DEFAULT_VALUES,
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.prayerWall(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(PRAYER_WALL_SETTINGS_KEYS)
      return data as Partial<PrayerWallSettingsFormData>
    },
  })

  useEffect(() => {
    if (!data) return
    form.reset(mergeSettingValues(PRAYER_WALL_DEFAULT_VALUES, data))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<PrayerWallSettingsFormData>(settingsKeys.prayerWall(), "settings.messages.prayer_wall_updated")

  const onSubmit = async (formData: PrayerWallSettingsFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
