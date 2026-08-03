"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { useTranslation } from "@/context/i18n-context"
import { applyPrimaryColor, DEFAULT_PRIMARY_COLOR, LOCAL_STORAGE_COLOR_KEY } from "@/lib/color-utils"
import {
  CHURCH_SETTINGS_KEYS,
  ChurchSettingsFormData,
  getChurchDefaultValues,
  getChurchSettingsSchema,
} from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"

export function useChurchSettings(locale: string) {
  const { t } = useTranslation()

  const form = useForm<ChurchSettingsFormData>({
    resolver: zodResolver(getChurchSettingsSchema(t)),
    defaultValues: getChurchDefaultValues(locale),
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.church(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(CHURCH_SETTINGS_KEYS)
      return data as Partial<ChurchSettingsFormData>
    },
  })

  useEffect(() => {
    if (!data) return

    const savedColor = data.app_primary_color ?? DEFAULT_PRIMARY_COLOR
    applyPrimaryColor(savedColor)
    localStorage.setItem(LOCAL_STORAGE_COLOR_KEY, savedColor)

    const mediaGalleryFolder = data.media_gallery_folder != null && `${data.media_gallery_folder}` !== ''
      ? Number(data.media_gallery_folder)
      : null

    // Laravel devuelve null para settings opcionales sin valor; el schema
    // espera string, así que se descartan los null para que ganen los defaults.
    const sanitizedData = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== null),
    ) as Partial<ChurchSettingsFormData>

    form.reset({
      ...getChurchDefaultValues(locale),
      ...sanitizedData,
      app_primary_color: savedColor,
      media_gallery_folder: mediaGalleryFolder,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<ChurchSettingsFormData>(
    settingsKeys.church(),
    "settings.messages.church_updated",
    (submitted) => {
      const color = submitted.app_primary_color ?? DEFAULT_PRIMARY_COLOR
      applyPrimaryColor(color)
      localStorage.setItem(LOCAL_STORAGE_COLOR_KEY, color)
    },
  )

  const onSubmit = async (formData: ChurchSettingsFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
