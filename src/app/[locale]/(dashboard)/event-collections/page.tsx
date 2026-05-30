"use client"

import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "../layoutPage"
import { EventCollectionList } from "@/modules/event-collections/components/EventCollectionList"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { EventCollectionForm } from "@/modules/event-collections/components/EventCollectionForm"
import { useState } from "react"

export default function EventCollectionsPage() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <LayoutPage
      title={t("eventCollections.page.title") || "Recaudos de Eventos"}
      description={t("eventCollections.page.description") || "Gestiona cobros, inscripciones y ventas de productos para tus eventos."}
      permission_view="view_events"
      breadcrumbs={[
        { label: t("eventCollections.page.breadcrumbs") || "Recaudos" },
      ]}
      toolbar={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Recaudo
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Recaudo</DialogTitle>
              <DialogDescription>
                Configura un nuevo sistema de recaudación para un evento existente. Puedes habilitar pagos por cuotas.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              <EventCollectionForm onSuccess={() => setOpen(false)} />
            </div>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="mt-8">
        <EventCollectionList onNew={() => setOpen(true)} />
      </div>
    </LayoutPage>
  )
}
