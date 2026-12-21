"use client"

import { useState } from "react"
import { useTranslation } from "@/context/i18n-context"
import { useChurchScope } from "@/modules/church-scope/context"
import { ChurchPickerDialog } from "@/modules/church-scope/components/church-picker/church-picker-dialog"
import { ChurchSwitcherTrigger } from "./church-switcher-trigger"

export function ChurchSwitcher() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const { church, isLocked, isEmpty, setChurchId } = useChurchScope()

  if (isLocked || isEmpty) {
    return <ChurchSwitcherTrigger name={church?.name ?? t("dashboard.scope.none")} />
  }

  return (
    <>
      <ChurchSwitcherTrigger
        name={church?.name ?? t("dashboard.scope.all")}
        hint={church?.district_name ?? undefined}
        expanded={open}
        onClick={() => setOpen(true)}
      />
      <ChurchPickerDialog
        open={open}
        onOpenChange={setOpen}
        value={church?.id}
        onSelect={setChurchId}
        allowAll
        description={t("dashboard.scope.picker.switch_description")}
      />
    </>
  )
}
