"use client"

import { UseFormReturn, useWatch } from "react-hook-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { ABSENCE_CATEGORY_LABELS, ABSENCE_TYPE_LABELS } from "../../types"
import type { AbsenceFormData } from "../../validations"

export function AbsenceSummaryCard({ form }: { form: UseFormReturn<AbsenceFormData> }) {
  const { t } = useTranslation()
  const [category, type, startDate, endDate, daysCount, isPaid] = useWatch({
    control: form.control,
    name: ["category", "type", "start_date", "end_date", "days_count", "is_paid"],
  })

  const rows = [
    { label: t("absences.category"), value: t(ABSENCE_CATEGORY_LABELS[category] ?? category) },
    { label: t("absences.type"), value: t(ABSENCE_TYPE_LABELS[type] ?? type) },
    { label: t("absences.date_range"), value: startDate && endDate ? `${startDate} → ${endDate}` : "-" },
    { label: t("absences.duration"), value: `${daysCount} ${Number(daysCount) === 1 ? t("absences.day") : t("absences.days")}`, mono: true },
    { label: t("absences.is_paid"), value: isPaid ? t("common.yes") : t("common.no") },
  ]

  return (
    <Card className="bg-muted/10 border shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">{t("absences.summary_card.title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between py-1 border-b border-border/50">
            <span className="text-muted-foreground">{r.label}:</span>
            <span className={`font-semibold text-foreground ${r.mono ? "font-mono" : ""}`}>{r.value}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

