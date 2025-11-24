"use client"

import { LayoutPage } from "../layoutPage";
import ServicesContent from "@/modules/services/components/services-content";


export default function ServicesPage() {
  return (
    <LayoutPage
      title="Servicios o Cultos"
      description="Gestión la programación de los servicios de la iglesia"
      permission_view="view_services"
      breadcrumbs={[{ label: "Servicios", href: "/services" }]}
    >
      <ServicesContent />
    </LayoutPage>
  )
}