"use client"

import { useTranslation } from "@/context/i18n-context"
import { useChurchSettings } from "../../hooks/useChurchSettings"
import { ChurchSettingsTab } from "../church-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function ChurchSection() {
  const { locale } = useTranslation()
  const { form, isLoading, onSubmit } = useChurchSettings(locale)
  return isLoading ? <SettingsPanelLoading /> : <ChurchSettingsTab form={form} onSubmit={onSubmit} />
}
