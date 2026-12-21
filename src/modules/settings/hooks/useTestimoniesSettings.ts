"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { TESTIMONIES_DEFAULT_VALUES, TESTIMONIES_SETTINGS_KEYS, TestimoniesSettingsFormData, testimoniesSchema } from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"
import { mergeSettingValues } from "../utils/merge-setting-values"

export function useTestimoniesSettings() {
  const form = useForm<TestimoniesSettingsFormData>({
    resolver: zodResolver(testimoniesSchema()),
    defaultValues: TESTIMONIES_DEFAULT_VALUES,
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.testimonies(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(TESTIMONIES_SETTINGS_KEYS)
      return data as Partial<TestimoniesSettingsFormData>
    },
  })

  useEffect(() => {
    if (!data) return
    form.reset(mergeSettingValues(TESTIMONIES_DEFAULT_VALUES, data))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<TestimoniesSettingsFormData>(settingsKeys.testimonies(), "settings.messages.testimonies_updated")

  const onSubmit = async (formData: TestimoniesSettingsFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
