import { z } from "zod"
import { DEFAULT_PRIMARY_COLOR } from "@/lib/color-utils"

export const CHURCH_SETTINGS_KEYS = [
  'app_name', 'app_address', 'app_phone', 'app_email',
  'app_logo', 'app_banner', 'website_url', 'facebook_url', 'instagram_url', 'tiktok_url', 'youtube_url',
  'system_timezone', 'system_language', 'media_gallery_folder', 'app_primary_color',
]

export const getChurchSettingsSchema = (t: (key: string) => string) => z.object({
  'app_name': z.string().min(1, t("settings.validation.church_name_required")),
  'app_address': z.string().optional(),
  'app_phone': z.string().optional(),
  'app_logo': z.string().nullable().optional(),
  'app_banner': z.string().nullable().optional(),
  'app_email': z.email(t("settings.validation.invalid_email")).optional().or(z.literal("")),
  'website_url': z.url(t("settings.validation.invalid_url")).optional().or(z.literal("")),
  'facebook_url': z.url(t("settings.validation.invalid_url")).optional().or(z.literal("")),
  'instagram_url': z.url(t("settings.validation.invalid_url")).optional().or(z.literal("")),
  'tiktok_url': z.url(t("settings.validation.invalid_url")).optional().or(z.literal("")),
  'youtube_url': z.url(t("settings.validation.invalid_url")).optional().or(z.literal("")),
  'system_timezone': z.string(),
  'system_language': z.string(),
  'media_gallery_folder': z.number().min(1).optional().nullable(),
  'app_primary_color': z.string().regex(/^#[0-9a-fA-F]{6}$/, t("settings.validation.invalid_color")).optional(),
})

export type ChurchSettingsFormData = z.infer<ReturnType<typeof getChurchSettingsSchema>>

export function getChurchDefaultValues(locale: string): ChurchSettingsFormData {
  return {
    app_name: '',
    app_address: '',
    app_phone: '',
    app_email: '',
    website_url: '',
    facebook_url: '',
    instagram_url: '',
    tiktok_url: '',
    youtube_url: '',
    app_logo: '',
    app_banner: '',
    system_timezone: 'America/Bogota',
    system_language: locale,
    app_primary_color: DEFAULT_PRIMARY_COLOR,
    media_gallery_folder: null,
  }
}
