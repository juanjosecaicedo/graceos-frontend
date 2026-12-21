"use client"

import { useState, type ReactNode } from "react"
import { Church } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { useChurchScope } from "../context"
import { ChurchNotice } from "./church-notice"
import { ChurchPickerDialog } from "./church-picker/church-picker-dialog"

/** Para módulos que trabajan siempre sobre una sede concreta. Abre el selector al entrar. */
export function ChurchRequired({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { churchId, setChurchId } = useChurchScope()
  const [open, setOpen] = useState(true)

  if (churchId) return children

  return (
    <>
      <ChurchNotice
        icon={Church}
        title={t("dashboard.scope.pick_title")}
        description={t("dashboard.scope.pick_description")}
      >
        <Button className="mt-1" onClick={() => setOpen(true)}>
          {t("dashboard.scope.picker.open")}
        </Button>
      </ChurchNotice>

      <ChurchPickerDialog open={open} onOpenChange={setOpen} onSelect={setChurchId} />
    </>
  )
}
