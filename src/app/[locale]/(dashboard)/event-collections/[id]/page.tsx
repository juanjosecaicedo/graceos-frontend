"use client"

import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "../../layoutPage"
import { EventCollectionDetails } from "@/modules/event-collections/components"
import { use } from "react"

export default function EventCollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useTranslation()
  const { id } = use(params)

  return (
    <LayoutPage
      permission_view="view_events"
      breadcrumbs={[
        { label: t("eventCollections.page.breadcrumbs") || "Recaudos", href: "/event-collections" },
        { label: "Detalles de Colecta" },
      ]}
    >
      <EventCollectionDetails id={parseInt(id)} />
    </LayoutPage>
  )
}
