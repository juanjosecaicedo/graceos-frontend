'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import ChurchDetailContent from "@/modules/churches/components/church-detail-content"

interface Props {
  params: Promise<{ id: string }>
}

export default function ChurchDetailPage({ params }: Props) {
  const { id } = use(params)

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.VIEW}
      breadcrumbs={[
        { href: "/churches", label: "Iglesias y Células" },
        { label: "Detalle de iglesia" },
      ]}
      title="Detalle de iglesia"
      description="Información completa de la iglesia o célula"
      backUrl="/churches"
    >
      <ChurchDetailContent churchId={id} />
    </LayoutPage>
  )
}
