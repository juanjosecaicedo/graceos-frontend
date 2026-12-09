import { z } from "zod"

export const SECURITY_SETTINGS_KEYS = [
  "security_session_timeout",
  "security_password_expiry",
  "security_login_attempts",
  "security_audit_log_purge_enabled",
  "security_audit_log_retention_days",
]

const wholeNumber = (t: (key: string) => string, min: number) =>
  z.number({ message: t("settings.validation.number_required") }).int().min(min, t("settings.validation.min_value"))

export const securitySchema = (t: (key: string) => string) => z.object({
  security_session_timeout: wholeNumber(t, 0),
  security_password_expiry: wholeNumber(t, 0),
  security_login_attempts: wholeNumber(t, 1),
  security_audit_log_purge_enabled: z.boolean(),
  security_audit_log_retention_days: wholeNumber(t, 1),
})

export type SecurityFormData = z.infer<ReturnType<typeof securitySchema>>

export const SECURITY_DEFAULT_VALUES: SecurityFormData = {
  security_session_timeout: 30,
  security_password_expiry: 90,
  security_login_attempts: 5,
  security_audit_log_purge_enabled: false,
  security_audit_log_retention_days: 365,
}
