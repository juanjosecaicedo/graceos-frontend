"use client"

import { LayoutPage } from "../layoutPage"
import AttendancesContent from "@/modules/attendances/components/attendances-content"

export default function AttendancePage() {
  return (
    <LayoutPage
      title="Asistencia"
      description="Registro y seguimiento de asistencia a cultos y eventos"
      permission_view="view_attendance"
      breadcrumbs={[{ label: "Asistencia", href: "/attendance" }]}
    >
      <AttendancesContent />
    </LayoutPage>
  )
}
