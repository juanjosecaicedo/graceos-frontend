"use client"

import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"

export function AbsenceNotStaffNotice({ onCancel }: { onCancel?: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="p-8 text-center space-y-4 rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 my-4">
      <div className="w-14 h-14 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
        <AlertCircle className="h-7 w-7" />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="text-lg font-bold text-foreground">{t("absences.public.creation_disabled_title")}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">{t("absences.public.creation_disabled_description")}</p>
      </div>
      {onCancel && (
        <Button variant="outline" size="sm" onClick={onCancel}>
          {t("absences.public.back_to_my_requests")}
        </Button>
      )}
    </div>
  )
}

