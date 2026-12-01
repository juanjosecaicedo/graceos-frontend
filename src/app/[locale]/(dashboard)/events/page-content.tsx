"use client"


import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "../layoutPage"
import EventsContent from "@/modules/events/components/events-content"

export default function EventsPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t("events.page.title")}
      description={t("events.page.description")}
      permission_view="view_events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs") },
      ]}
      docsUrl="/docs/eventos"
    >
      <EventsContent />
    </LayoutPage>
  )
}