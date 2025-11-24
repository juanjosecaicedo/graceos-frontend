"use client"


import { LayoutPage } from "../layoutPage"
import EventsContent from "@/modules/events/components/events-content"

export default function EventsPage() {
  return (
    <LayoutPage
      title="Eventos"
      description="Gestión de eventos, cultos y actividades de la iglesia"
      permission_view="view_events"
      breadcrumbs={[
        { label: "Eventos" },
      ]}
    >
      <EventsContent />
    </LayoutPage>
  )
}