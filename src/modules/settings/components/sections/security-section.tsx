"use client"

import { useSecuritySettings } from "../../hooks/useSecuritySettings"
import { SecuritySettingsTab } from "../security-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function SecuritySection() {
  const { form, isLoading, onSubmit } = useSecuritySettings()
  return isLoading ? <SettingsPanelLoading /> : <SecuritySettingsTab form={form} onSubmit={onSubmit} />
}
