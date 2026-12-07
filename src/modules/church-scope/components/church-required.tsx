"use client"

import type { ReactNode } from "react"
import { Church } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { useChurchScope } from "../context"
import { ChurchNotice } from "./church-notice"

/** Para módulos que trabajan siempre sobre una sede concreta. */
export function ChurchRequired({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { churchId, churches, setChurchId } = useChurchScope()

  if (churchId) return children

  return (
    <ChurchNotice
      icon={Church}
      title={t("dashboard.scope.pick_title")}
      description={t("dashboard.scope.pick_description")}
    >
      <div className="flex max-h-64 w-full flex-col gap-2 overflow-y-auto">
        {churches.map((church) => (
          <Button key={church.id} variant="outline" onClick={() => setChurchId(church.id)}>
            {church.name}
          </Button>
        ))}
      </div>
    </ChurchNotice>
  )
}
