import { z } from "zod"

export const NOTIFICATIONS_SETTINGS_KEYS = ["notifications_email_enabled", "notifications_whatsapp_enabled"]

export const notificationsSchema = () => z.object({
  notifications_email_enabled: z.boolean(),
  notifications_whatsapp_enabled: z.boolean(),
})

export type NotificationsFormData = z.infer<ReturnType<typeof notificationsSchema>>

export const NOTIFICATIONS_DEFAULT_VALUES: NotificationsFormData = {
  notifications_email_enabled: true,
  notifications_whatsapp_enabled: false,
}
