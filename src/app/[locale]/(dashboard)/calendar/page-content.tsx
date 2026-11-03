"use client"

import { LayoutPage } from "../layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"
import CalendarContent from "@/modules/calendar/components/calendar-content"

export default function CalendarPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t("calendar.title")}
      description={t("calendar.description")}
      permission_view={PERMISSIONS.EVENTS.VIEW}
      breadcrumbs={[{ label: t("calendar.title"), href: "/calendar" }]}
    >
      <CalendarContent />
    </LayoutPage>
  )
}
