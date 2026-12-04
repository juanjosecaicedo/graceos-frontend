import { Bell, Calendar, CalendarCog, CalendarOff, Church, CreditCard, HeartHandshake, LayoutDashboard, LucideIcon, Mail, Shield, Sparkles, Trophy, Users } from "lucide-react"

export type SettingsTabValue =
  | "church"
  | "membership"
  | "dashboard"
  | "finance"
  | "notifications"
  | "smtp"
  | "appointments"
  | "volunteering"
  | "events"
  | "absences"
  | "daily_challenge"
  | "ai"
  | "security"

export interface SettingsNavItem {
  value: SettingsTabValue
  icon: LucideIcon
  labelKey: string
}

export interface SettingsNavGroup {
  titleKey: string
  items: SettingsNavItem[]
}

export const SETTINGS_NAV_GROUPS: SettingsNavGroup[] = [
  {
    titleKey: "settings.groups.general",
    items: [
      { value: "church", icon: Church, labelKey: "settings.tabs.church" },
      { value: "membership", icon: Users, labelKey: "settings.tabs.membership" },
      { value: "dashboard", icon: LayoutDashboard, labelKey: "settings.tabs.dashboard" },
      { value: "ai", icon: Sparkles, labelKey: "settings.tabs.ai" },
    ],
  },
  {
    titleKey: "settings.groups.finances",
    items: [
      { value: "finance", icon: CreditCard, labelKey: "settings.tabs.billing" },
    ],
  },
  {
    titleKey: "settings.groups.communication",
    items: [
      { value: "notifications", icon: Bell, labelKey: "settings.tabs.notifications" },
      { value: "smtp", icon: Mail, labelKey: "settings.tabs.smtp" },
    ],
  },
  {
    titleKey: "settings.groups.modules",
    items: [
      { value: "events", icon: Calendar, labelKey: "settings.tabs.events" },
      { value: "appointments", icon: CalendarCog, labelKey: "settings.tabs.appointments" },
      { value: "volunteering", icon: HeartHandshake, labelKey: "settings.tabs.volunteering" },
      { value: "absences", icon: CalendarOff, labelKey: "settings.tabs.absences" },
      { value: "daily_challenge", icon: Trophy, labelKey: "settings.tabs.daily_challenge" },
    ],
  },
  {
    titleKey: "settings.groups.security_data",
    items: [
      { value: "security", icon: Shield, labelKey: "settings.tabs.security" },
    ],
  },
]
