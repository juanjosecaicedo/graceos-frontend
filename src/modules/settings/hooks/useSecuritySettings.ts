"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { useTranslation } from "@/context/i18n-context"
import { SECURITY_DEFAULT_VALUES, SECURITY_SETTINGS_KEYS, SecurityFormData, securitySchema } from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"

export function useSecuritySettings() {
  const { t } = useTranslation()

  const form = useForm<SecurityFormData>({
    resolver: zodResolver(securitySchema(t)),
    defaultValues: SECURITY_DEFAULT_VALUES,
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.security(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(SECURITY_SETTINGS_KEYS)
      return data as Partial<SecurityFormData>
    },
  })

  useEffect(() => {
    if (!data) return
    // Laravel devuelve null para claves sin valor (ganan los valores por defecto)
    // y los números como texto («30»), así que se convierten.
    const loaded = Object.fromEntries(
      Object.entries(data as Record<string, unknown>)
        .filter(([, value]) => value !== null)
        .map(([key, value]) => [key, typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value)) ? Number(value) : value]),
    )
    form.reset({ ...SECURITY_DEFAULT_VALUES, ...loaded })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<SecurityFormData>(settingsKeys.security(), "settings.messages.security_updated")

  const onSubmit = async (formData: SecurityFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
