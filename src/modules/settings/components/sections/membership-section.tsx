"use client"

import { useMembershipSettings } from "../../hooks/useMembershipSettings"
import { MembershipSettingsTab } from "../membership-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function MembershipSection() {
  const { form, isLoading, onSubmit } = useMembershipSettings()
  return isLoading ? <SettingsPanelLoading /> : <MembershipSettingsTab form={form} onSubmit={onSubmit} />
}
