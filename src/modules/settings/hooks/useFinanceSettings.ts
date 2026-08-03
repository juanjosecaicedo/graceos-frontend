"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { useTranslation } from "@/context/i18n-context"
import {
  FINANCE_DEFAULT_VALUES,
  FINANCE_SETTINGS_KEYS,
  FinanceFormData,
  getFinanceSchema,
} from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"
import { useSiigoMetadata } from "./useSiigoMetadata"

export function useFinanceSettings() {
  const { t } = useTranslation()

  const form = useForm<FinanceFormData>({
    resolver: zodResolver(getFinanceSchema(t)),
    defaultValues: FINANCE_DEFAULT_VALUES,
  })

  const siigoMetadata = useSiigoMetadata()

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.finance(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(FINANCE_SETTINGS_KEYS)
      return data as Partial<FinanceFormData>
    },
  })

  useEffect(() => {
    if (!data) return

    const dataico = data.finance_dataico_config ?? {}
    const siigo = data.finance_siigo_config ?? {}

    form.reset({
      ...FINANCE_DEFAULT_VALUES,
      ...data,
      finance_dataico_config: {
        account_id: dataico.account_id ?? '',
        auth_token: dataico.auth_token ?? '',
        user_email: dataico.user_email ?? '',
      },
      finance_siigo_config: {
        ...FINANCE_DEFAULT_VALUES.finance_siigo_config,
        ...siigo,
      },
    })

    if (siigo.username && siigo.access_key) {
      siigoMetadata.loadMetadata(siigo.purchase_document_id ? "FC" : "FV")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<FinanceFormData>(settingsKeys.finance(), "settings.messages.finance_updated")

  const onSubmit = async (formData: FinanceFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit, siigoMetadata }
}
