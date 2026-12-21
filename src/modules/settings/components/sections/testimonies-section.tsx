"use client"

import { useTestimoniesSettings } from "../../hooks/useTestimoniesSettings"
import { TestimoniesSettingsTab } from "../testimonies-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function TestimoniesSection() {
  const { form, isLoading, onSubmit } = useTestimoniesSettings()
  return isLoading ? <SettingsPanelLoading /> : <TestimoniesSettingsTab form={form} onSubmit={onSubmit} />
}
