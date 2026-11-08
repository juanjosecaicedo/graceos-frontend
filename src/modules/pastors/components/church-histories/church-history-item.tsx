"use client"

import { CheckCircle2, MapPin, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { ChurchHistoryResource } from "@/modules/pastors/types"

interface Props {
  history: ChurchHistoryResource
  onEdit: (h: ChurchHistoryResource) => void
  onDelete: (id: string) => void
}

export function ChurchHistoryItem({ history, onEdit, onDelete }: Props) {
  const { t, locale } = useTranslation()
  const a = history.attributes
  const dateLocale = locale === "en" ? "en-US" : "es-CO"

  return (
    <div className="relative flex gap-4 pl-12">
      <div
        className={`absolute left-3.5 top-3 h-3 w-3 rounded-full border-2 ${
          a.is_current ? "bg-primary border-primary" : "bg-background border-muted-foreground"
        }`}
      />
      <Card className="flex-1">
        <CardContent className="pt-4 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm">{a.church_name}</span>
                {a.is_current && (
                  <Badge className="text-xs gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    {t("pastors.church_history.current")}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{a.role}</p>
              {a.church_location && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3" />
                  {a.church_location}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(a.start_date).toLocaleDateString(dateLocale, { year: "numeric", month: "short" })}
                {" — "}
                {a.end_date
                  ? new Date(a.end_date).toLocaleDateString(dateLocale, { year: "numeric", month: "short" })
                  : t("pastors.church_history.present")}
              </p>
              {a.reason_for_leaving && (
                <p className="text-xs text-muted-foreground mt-1 italic">
                  {t("pastors.church_history.leaving_reason").replace("{reason}", a.reason_for_leaving)}
                </p>
              )}
            </div>
            <div className="flex gap-1 shrink-0">
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => onEdit(history)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => onDelete(history.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

