"use client"

import { usePrayerWallSettings } from "../../hooks/usePrayerWallSettings"
import { PrayerWallSettingsTab } from "../prayer-wall-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function PrayerWallSection() {
  const { form, isLoading, onSubmit } = usePrayerWallSettings()
  return isLoading ? <SettingsPanelLoading /> : <PrayerWallSettingsTab form={form} onSubmit={onSubmit} />
}
