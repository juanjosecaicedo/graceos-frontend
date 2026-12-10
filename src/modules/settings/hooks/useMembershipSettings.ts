"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SettingApi } from "@/lib/setting-api"
import { useTranslation } from "@/context/i18n-context"
import {
  MEMBERSHIP_DEFAULT_VALUES,
  MEMBERSHIP_SETTINGS_KEYS,
  MembershipFormData,
  membershipSchema,
} from "../validations"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"
import { mergeSettingValues } from "../utils/merge-setting-values"

export function useMembershipSettings() {
  const { t } = useTranslation()

  const form = useForm<MembershipFormData>({
    resolver: zodResolver(membershipSchema(t)),
    defaultValues: MEMBERSHIP_DEFAULT_VALUES,
  })

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.membership(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(MEMBERSHIP_SETTINGS_KEYS)
      return data as Partial<MembershipFormData>
    },
  })

  useEffect(() => {
    if (!data) return
    form.reset(mergeSettingValues(MEMBERSHIP_DEFAULT_VALUES, data))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const saveMutation = useSaveSettings<MembershipFormData>(settingsKeys.membership(), "settings.messages.membership_updated")

  const onSubmit = async (formData: MembershipFormData) => {
    await saveMutation.mutateAsync(formData)
  }

  return { form, isLoading, onSubmit }
}
