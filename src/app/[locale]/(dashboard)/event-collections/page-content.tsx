"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { LayoutPage } from "../layoutPage"
import { EventCollectionList } from "@/modules/event-collections/components/EventCollectionList"
import { EventCollectionForm } from "@/modules/event-collections/components/EventCollectionForm"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function EventCollectionsPage() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <LayoutPage
      title={t("eventCollections.page.title")}
      description={t("eventCollections.page.description")}
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.VIEW}
      breadcrumbs={[
        { label: t("eventCollections.page.breadcrumbs") },
      ]}
      toolbar={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
              {t("eventCollections.list.new_eventCollection")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>
                {t("eventCollections.page.create_dialog_title")}
              </DialogTitle>
              <DialogDescription>
                {t("eventCollections.page.create_dialog_desc")}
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
