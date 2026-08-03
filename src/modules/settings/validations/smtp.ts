import { z } from "zod"

export const SMTP_SETTINGS_KEYS = [
  'smtp_host', 'smtp_port', 'smtp_secure', 'smtp_user', 'smtp_password', 'smtp_from_email', 'smtp_from_name',
]

export const getSmtpSchema = (t: (key: string) => string) => z.object({
  smtp_host: z.string().min(1, t("settings.validation.smtp_host_required")),
  smtp_port: z.number().min(1, t("settings.validation.smtp_port_required")),
  smtp_user: z.string().optional(),
  smtp_password: z.string().optional(),
  smtp_from_email: z.string().email(t("settings.validation.invalid_email")),
  smtp_from_name: z.string().min(1, t("settings.validation.smtp_name_required")),
})

export type SmtpFormValues = z.infer<ReturnType<typeof getSmtpSchema>>

export const SMTP_DEFAULT_VALUES: SmtpFormValues = {
  smtp_host: "",
  smtp_port: 587,
  smtp_user: "",
  smtp_password: "",
  smtp_from_email: "",
  smtp_from_name: "",
}

export const smtpTestSchema = (t: (key: string) => string) => z.object({
  to: z.string().email(t("settings.validation.invalid_email")),
  subject: z.string().min(1, t("settings.validation.subject_required")),
  message: z.string().min(1, t("settings.validation.message_required")),
})

export type SmtpTestFormData = z.infer<ReturnType<typeof smtpTestSchema>>
