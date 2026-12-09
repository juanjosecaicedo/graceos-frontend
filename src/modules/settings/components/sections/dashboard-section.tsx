"use client"

import DashboardSettingsTab from "@/modules/dashboard/components/dashboard-settings-tab"
import { useDashboardSettingsForm } from "../../hooks/useDashboardSettingsForm"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function DashboardSection() {
  const { form, isLoading, onSubmit } = useDashboardSettingsForm()
  return isLoading ? <SettingsPanelLoading /> : <DashboardSettingsTab form={form} onSubmit={onSubmit} />
}
