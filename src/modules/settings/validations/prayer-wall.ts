import { z } from "zod"

export const PRAYER_WALL_SETTINGS_KEYS = ["prayer_wall_cross_church_enabled"]

export const prayerWallSchema = () => z.object({
  prayer_wall_cross_church_enabled: z.boolean(),
})

export type PrayerWallSettingsFormData = z.infer<ReturnType<typeof prayerWallSchema>>

export const PRAYER_WALL_DEFAULT_VALUES: PrayerWallSettingsFormData = {
  prayer_wall_cross_church_enabled: false,
}
