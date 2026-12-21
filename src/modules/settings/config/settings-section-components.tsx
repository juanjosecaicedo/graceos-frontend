import type { ComponentType } from "react"
import { AppointmentsSettingsTab } from "@/modules/appointments/components/appointments-settings-tab"
import { VolunteerOpportunitiesSettingsTab } from "@/modules/volunteer-opportunities/components/volunteer-opportunities-settings-tab"
import { EventsSettingsTab } from "@/modules/events/components/events-settings-tab"
import { AiSettingsTab } from "@/modules/ai/components/settings/ai-settings-tab"
import { DailyChallengeSettingsTab } from "@/modules/daily-challenges/components/settings/daily-challenge-settings-tab"
import { DailyVerseSettingsContent } from "@/modules/daily-verses/components/DailyVerseSettingsContent"
import { AbsencesSettingsTab } from "../components/absences-settings-tab"
import { SmtpSettingsTab } from "../components/smtp/smtp-settings-tab"
import { ChurchSection } from "../components/sections/church-section"
import { MembershipSection } from "../components/sections/membership-section"
import { DashboardSection } from "../components/sections/dashboard-section"
import { BillingSection } from "../components/sections/billing-section"
import { NotificationsSection } from "../components/sections/notifications-section"
import { SecuritySection } from "../components/sections/security-section"
import { ChatSection } from "../components/sections/chat-section"
import { PrayerWallSection } from "../components/sections/prayer-wall-section"
import { TestimoniesSection } from "../components/sections/testimonies-section"
import type { SettingsSectionSlug } from "./settings-sections"

/** Only the active section is mounted, so only its settings are fetched. */
export const SETTINGS_SECTION_COMPONENTS: Record<SettingsSectionSlug, ComponentType> = {
  church: ChurchSection,
  membership: MembershipSection,
  dashboard: DashboardSection,
  ai: AiSettingsTab,
  billing: BillingSection,
  notifications: NotificationsSection,
  smtp: SmtpSettingsTab,
  events: EventsSettingsTab,
  appointments: AppointmentsSettingsTab,
  volunteering: VolunteerOpportunitiesSettingsTab,
  absences: AbsencesSettingsTab,
  "daily-challenge": DailyChallengeSettingsTab,
  "daily-verses": DailyVerseSettingsContent,
  chat: ChatSection,
  "prayer-wall": PrayerWallSection,
  testimonies: TestimoniesSection,
  security: SecuritySection,
}
