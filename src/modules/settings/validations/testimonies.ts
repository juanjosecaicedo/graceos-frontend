import { z } from "zod"

export const TESTIMONIES_SETTINGS_KEYS = ["testimonies_cross_church_enabled", "testimonies_auto_approve"]

export const testimoniesSchema = () => z.object({
  testimonies_cross_church_enabled: z.boolean(),
  testimonies_auto_approve: z.boolean(),
})

export type TestimoniesSettingsFormData = z.infer<ReturnType<typeof testimoniesSchema>>

export const TESTIMONIES_DEFAULT_VALUES: TestimoniesSettingsFormData = {
  testimonies_cross_church_enabled: false,
  testimonies_auto_approve: false,
}
