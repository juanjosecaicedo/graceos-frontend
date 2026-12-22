"use client"

import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import type { UserChurch } from "@/modules/dashboard/types/scope"
import { ALL, type PickerSelection } from "../../lib/picker"

interface FooterProps {
  selection: PickerSelection
  churches: UserChurch[]
  shown: number
  total: number
  onCancel: () => void
  onConfirm: () => void
}

export function ChurchPickerFooter({ selection, churches, shown, total, onCancel, onConfirm }: FooterProps) {
  const { t } = useTranslation()
  const name =
    selection === ALL ? t("dashboard.scope.all") : churches.find((church) => church.id === selection)?.name

  return (
    <div className="flex items-center gap-3 border-t bg-muted/40 px-6 py-3.5 max-sm:flex-col max-sm:items-stretch max-sm:pb-6">
      <div className="flex min-w-0 flex-1 flex-col" aria-live="polite">
        <span className="text-xs text-muted-foreground">{t("dashboard.scope.picker.count", { shown, total })}</span>
        <span className="truncate text-[13px] font-medium">
          {name ? t("dashboard.scope.picker.selected", { name }) : t("dashboard.scope.picker.none_selected")}
        </span>
      </div>
      <div className="flex gap-2 max-sm:flex-col-reverse">
        <Button variant="outline" className="h-10" onClick={onCancel}>
          {t("dashboard.scope.picker.cancel")}
        </Button>
        <Button className="h-10" disabled={selection === undefined} onClick={onConfirm}>
          {t("dashboard.scope.picker.confirm")}
        </Button>
      </div>
    </div>
  )
}
