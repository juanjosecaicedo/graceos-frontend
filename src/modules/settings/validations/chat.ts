import { z } from "zod"

export const CHAT_SETTINGS_KEYS = [
  "chat_member_direct_enabled",
  "chat_member_channels_enabled",
  "chat_cross_church_enabled",
]

export const chatSchema = () => z.object({
  chat_member_direct_enabled: z.boolean(),
  chat_member_channels_enabled: z.boolean(),
  chat_cross_church_enabled: z.boolean(),
})

export type ChatSettingsFormData = z.infer<ReturnType<typeof chatSchema>>

export const CHAT_DEFAULT_VALUES: ChatSettingsFormData = {
  chat_member_direct_enabled: true,
  chat_member_channels_enabled: true,
  chat_cross_church_enabled: true,
}
