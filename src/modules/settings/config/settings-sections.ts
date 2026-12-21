import {
  Bell, BookOpen, Calendar, CalendarCog, CalendarOff, Church, CreditCard, HeartHandshake,
  HandHeart, LayoutDashboard, LucideIcon, Mail, MessagesSquare, Quote, Shield, Sparkles, Trophy, Users,
} from "lucide-react"
import { PERMISSIONS } from "@/lib/permissions"

export type SettingsSectionSlug =
  | "church" | "membership" | "dashboard" | "ai"
  | "billing" | "notifications" | "smtp"
  | "events" | "appointments" | "volunteering" | "absences" | "daily-challenge"
  | "daily-verses" | "chat" | "prayer-wall" | "testimonies" | "security"

export interface SettingsSection {
  slug: SettingsSectionSlug
  icon: LucideIcon
  /** Prefix for `title`, `description` and `keywords` under `settings.sections`. */
  key: string
  permission?: string
  allowSystem?: boolean
}

export interface SettingsSectionGroup {
  titleKey: string
  sections: SettingsSection[]
}

export const DEFAULT_SETTINGS_SECTION: SettingsSectionSlug = "church"

export const SETTINGS_SECTION_GROUPS: SettingsSectionGroup[] = [
  {
    titleKey: "settings.groups.general",
    sections: [
      { slug: "church", icon: Church, key: "church" },
      { slug: "membership", icon: Users, key: "membership" },
      { slug: "dashboard", icon: LayoutDashboard, key: "dashboard" },
      { slug: "ai", icon: Sparkles, key: "ai" },
    ],
  },
  {
    titleKey: "settings.groups.finance_communication",
    sections: [
      { slug: "billing", icon: CreditCard, key: "billing" },
      { slug: "notifications", icon: Bell, key: "notifications" },
      { slug: "smtp", icon: Mail, key: "smtp" },
    ],
  },
  {
    titleKey: "settings.groups.modules_security",
    sections: [
      { slug: "events", icon: Calendar, key: "events" },
      { slug: "appointments", icon: CalendarCog, key: "appointments" },
      { slug: "volunteering", icon: HeartHandshake, key: "volunteering" },
      { slug: "absences", icon: CalendarOff, key: "absences" },
      { slug: "daily-challenge", icon: Trophy, key: "daily_challenge" },
      {
        slug: "daily-verses",
        icon: BookOpen,
        key: "daily_verses",
        permission: PERMISSIONS.DAILY_VERSES.SETTINGS,
        allowSystem: true,
      },
      { slug: "chat", icon: MessagesSquare, key: "chat" },
      { slug: "prayer-wall", icon: HandHeart, key: "prayer_wall" },
      { slug: "testimonies", icon: Quote, key: "testimonies" },
      { slug: "security", icon: Shield, key: "security" },
    ],
  },
]

export const SETTINGS_SECTIONS = SETTINGS_SECTION_GROUPS.flatMap((g) => g.sections)

export const findSettingsSection = (slug: string | undefined) =>
  SETTINGS_SECTIONS.find((s) => s.slug === slug)

export const settingsSectionPath = (slug: SettingsSectionSlug) => `/settings/${slug}`

export const canAccessSettingsSection = (
  section: SettingsSection,
  isSystem: boolean,
  hasPermission: (permission: string) => boolean,
) =>
  !section.permission ||
  hasPermission(section.permission) ||
  (section.allowSystem === true && isSystem)
