"use client"

import { useNotificationSettings } from "../../hooks/useNotificationSettings"
import { NotificationsSettingsTab } from "../notifications-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function NotificationsSection() {
  const { form, isLoading, onSubmit } = useNotificationSettings()
  return isLoading ? <SettingsPanelLoading /> : <NotificationsSettingsTab form={form} onSubmit={onSubmit} />
}
