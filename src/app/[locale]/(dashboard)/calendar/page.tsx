"use client"

import { LayoutPage } from "../layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"
import { Pattern as EventCalendar } from "@/components/examples/c-event-calendar-3"

export default function CalendarPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t("calendar.title")}
      description={t("calendar.description")}
      permission_view={PERMISSIONS.EVENTS.VIEW}
      breadcrumbs={[{ label: t("calendar.title"), href: "/calendar" }]}
    >
      <EventCalendar />
    </LayoutPage>
  )
}
