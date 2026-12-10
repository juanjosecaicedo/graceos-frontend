import { z } from "zod"

export const MEMBERSHIP_SETTINGS_KEYS = [
  'membership_auto_approve', 'membership_require_baptism', 'membership_min_age',
]

export const membershipSchema = (t: (key: string) => string) => z.object({
  'membership_auto_approve': z.boolean(),
  'membership_require_baptism': z.boolean(),
  'membership_min_age': z.number({ message: t("settings.validation.number_required") }).min(0, t("settings.validation.min_age")).max(100, t("settings.validation.max_age")),
})

export type MembershipFormData = z.infer<ReturnType<typeof membershipSchema>>

export const MEMBERSHIP_DEFAULT_VALUES: MembershipFormData = {
  membership_auto_approve: false,
  membership_require_baptism: true,
  membership_min_age: 12,
}
