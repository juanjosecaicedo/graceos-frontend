"use client"

import { useChatSettings } from "../../hooks/useChatSettings"
import { ChatSettingsTab } from "../chat-settings-tab"
import { SettingsPanelLoading } from "../settings-panel-loading"

export function ChatSection() {
  const { form, isLoading, onSubmit } = useChatSettings()
  return isLoading ? <SettingsPanelLoading /> : <ChatSettingsTab form={form} onSubmit={onSubmit} />
}
