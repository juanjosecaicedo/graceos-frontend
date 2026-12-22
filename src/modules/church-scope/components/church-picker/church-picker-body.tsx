"use client"

import { Church } from "lucide-react"
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useTranslation } from "@/context/i18n-context"
import type { UserChurch, UserChurches } from "@/modules/dashboard/types/scope"
import { useChurchPicker } from "../../hooks/useChurchPicker"
import { ALL, type PickerSelection } from "../../lib/picker"
import { pushRecentChurchId } from "../../lib/recents"
import type { ChurchPickerDialogProps } from "./church-picker-dialog"
import { ChurchPickerFilters } from "./church-picker-filters"
import { ChurchPickerFooter } from "./church-picker-footer"
import { ChurchPickerList } from "./church-picker-list"

type BodyProps = Omit<ChurchPickerDialogProps, "open" | "onOpenChange"> & {
  churches: UserChurch[]
  meta?: UserChurches["meta"]
  onClose: () => void
}

export function ChurchPickerBody({ churches, meta, value, onSelect, allowAll, description, onClose }: BodyProps) {
  const { t } = useTranslation()
  const initial: PickerSelection = value ?? (allowAll ? ALL : undefined)
  const picker = useChurchPicker(churches, initial)

  const confirm = (selection: PickerSelection = picker.selection) => {
    if (selection === undefined) return
    if (selection !== ALL) pushRecentChurchId(selection)
    onSelect(selection === ALL ? undefined : selection)
    onClose()
  }

  return (
    <>
      <DialogHeader className="flex-row items-start gap-3 border-b px-6 pt-5 pb-4 text-left">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Church className="size-5 text-primary" aria-hidden />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5 pr-8">
          <DialogTitle>{t("dashboard.scope.picker.title")}</DialogTitle>
          <DialogDescription>{description ?? t("dashboard.scope.picker.description")}</DialogDescription>
        </span>
      </DialogHeader>

      <ChurchPickerFilters picker={picker} />

      <ChurchPickerList
        picker={picker}
        churches={churches}
        current={value}
        allowAll={allowAll}
        meta={meta}
        onConfirm={confirm}
      />

      <ChurchPickerFooter
        selection={picker.selection}
        churches={churches}
        shown={picker.shown}
        total={churches.length}
        onCancel={onClose}
        onConfirm={() => confirm()}
      />
    </>
  )
}
