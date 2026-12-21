"use client"

import { SearchX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"

export function ChurchPickerEmpty({ onClear }: { onClear: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <SearchX className="size-8 text-muted-foreground" aria-hidden />
      <p className="text-sm font-semibold">{t("dashboard.scope.picker.empty_title")}</p>
      <p className="text-sm text-muted-foreground">{t("dashboard.scope.picker.empty_description")}</p>
      <Button variant="outline" size="sm" className="mt-2" onClick={onClear}>
        {t("dashboard.scope.picker.clear")}
      </Button>
    </div>
  )
}
