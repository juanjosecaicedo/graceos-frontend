"use client"

import { CalendarDays, PlusCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  statusFilter: string
  isStaff: boolean
  onRequestNew: () => void
}

export function PublicEmptyState({ statusFilter, isStaff, onRequestNew }: Props) {
  const { t } = useTranslation()
  const statusLabel = t(`absences.statuses.${statusFilter}`)

  return (
    <div className="py-16 text-center space-y-4 max-w-sm mx-auto">
      <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
        <CalendarDays className="h-8 w-8" />
      </div>
      <div>
        <h4 className="font-semibold text-lg text-foreground">{t("absences.public.empty_title")}</h4>
        <p className="text-sm text-muted-foreground mt-1">
          {statusFilter === "all"
            ? t("absences.public.empty_description_default")
            : t("absences.public.empty_description_filtered", { status: statusLabel }).replace("{status}", statusLabel)}
        </p>
      </div>
      {isStaff ? (
        <Button onClick={onRequestNew} className="shadow-md">
          <PlusCircle className="h-4 w-4 mr-1.5" />
          {t("absences.public.create_request_button")}
        </Button>
      ) : (
        <p className="text-xs text-muted-foreground italic">{t("absences.public.staff_only_message")}</p>
      )}
    </div>
  )
}

