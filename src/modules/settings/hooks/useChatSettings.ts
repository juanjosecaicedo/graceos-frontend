"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { CHAT_DEFAULT_VALUES, CHAT_SETTINGS_KEYS, ChatSettingsFormData, chatSchema } from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"
import { mergeSettingValues } from "../utils/merge-setting-values"

export function useChatSettings() {
  const form = useForm<ChatSettingsFormData>({
    resolver: zodResolver(chatSchema()),
    defaultValues: CHAT_DEFAULT_VALUES,
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.chat(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(CHAT_SETTINGS_KEYS)
      return data as Partial<ChatSettingsFormData>
    },
  })

  useEffect(() => {
    if (!data) return
    form.reset(mergeSettingValues(CHAT_DEFAULT_VALUES, data))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<ChatSettingsFormData>(settingsKeys.chat(), "settings.messages.chat_updated")

  const onSubmit = async (formData: ChatSettingsFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
