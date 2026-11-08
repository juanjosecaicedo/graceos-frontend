"use client"

import { AlertCircle, Building2, CalendarDays, Clock, FileText, Palmtree, Stethoscope, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { ABSENCE_CATEGORY_LABELS, ABSENCE_TYPE_LABELS, AbsenceResource } from "../../types"
import { PublicStatusBadge } from "./public-status-badge"
import { useAbsenceDateFormatter } from "./use-absence-date-formatter"

const CATEGORY_ICON: Record<string, React.ReactNode> = {
  vacation: <Palmtree className="h-5 w-5 text-amber-500" />,
  illness: <Stethoscope className="h-5 w-5 text-rose-500" />,
}

export function PublicAbsenceCard({ absence, onCancel }: { absence: AbsenceResource; onCancel: (a: AbsenceResource) => void }) {
  const { t } = useTranslation()
  const fmt = useAbsenceDateFormatter()
  const a = absence.attributes
  const days = Number(a.days_count)

  return (
    <Card className="overflow-hidden border border-border/70 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md">
      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="p-2 rounded-lg bg-muted/60 shrink-0">{CATEGORY_ICON[a.category] ?? <Clock className="h-5 w-5 text-blue-500" />}</div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-base text-foreground">{t(ABSENCE_TYPE_LABELS[a.type] ?? a.type)}</h4>
                <span className="text-xs text-muted-foreground">• {t(ABSENCE_CATEGORY_LABELS[a.category] ?? a.category)}</span>
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                <CalendarDays className="h-3.5 w-3.5 text-primary" />
                <span>{fmt(a.start_date)} - {fmt(a.end_date)}</span>
                <span className="font-semibold text-foreground">({days} {days === 1 ? t("absences.day") : t("absences.days")})</span>
              </p>
            </div>
          </div>

          {(a.reason || a.entity_name || a.certificate_url) && (
            <div className="bg-muted/30 rounded-lg p-3 text-xs space-y-1.5 mt-2">
              {a.entity_name && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5 text-primary" />
                  <span><strong>{t("absences.public.entity")}:</strong> {a.entity_name}</span>
                </div>
              )}
              {a.reason && <p className="text-foreground/90 leading-relaxed"><strong>{t("absences.reason")}:</strong> {a.reason}</p>}
              {a.certificate_url && (
                <a href={a.certificate_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline font-semibold pt-1">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{t("absences.public.view_attachment")} ({a.certificate_name || t("absences.view_file")})</span>
                </a>
              )}
            </div>
          )}

          {a.status === "rejected" && a.rejection_reason && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold"><AlertCircle className="h-4 w-4" /><span>{t("absences.public.rejection_reason")}:</span></div>
              <p>{a.rejection_reason}</p>
            </div>
          )}
        </div>

        <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0">
          <PublicStatusBadge status={a.status} />
          {a.status === "requested" && (
            <Button variant="outline" size="sm" onClick={() => onCancel(absence)} className="text-xs text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30">
              <XCircle className="h-3.5 w-3.5 mr-1" />
              {t("common.cancel")}
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

