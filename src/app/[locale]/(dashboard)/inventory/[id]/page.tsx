'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { InventoryDetailContent } from "@/modules/inventories/components/inventory-detail-content"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  params: Promise<{ id: string }>
}

export default function InventoryDetailPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/inventory", label: t("inventories.title") },
        { label: "Detalle del Activo" },
      ]}
      permission_view="view_inventory"
      title="Hoja de Vida del Activo"
      description="Historial de mantenimientos periódicos, evidencias y tareas de seguimiento"
      backUrl="/inventory"
    >
      <InventoryDetailContent inventoryId={id} />
    </LayoutPage>
  )
}
