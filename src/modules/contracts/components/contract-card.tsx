"use client"

import { AlertTriangle, CheckCircle2, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { CONTRACT_STATUS_LABELS, CONTRACT_TYPE_LABELS, ContractResource, SALARY_TYPE_LABELS } from "../types"

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  expired: "destructive",
  terminated: "outline",
  pending: "secondary",
}

function isExpiringSoon(endDate: string | null): boolean {
  if (!endDate) return false
  const end = new Date(endDate)
  const today = new Date()
  return end <= new Date(today.getTime() + 30 * 86400000) && end >= today
}

interface Props {
  contract: ContractResource
  onEdit: (c: ContractResource) => void
  onDelete: (id: string) => void
}

export function ContractCard({ contract, onEdit, onDelete }: Props) {
  const { t } = useTranslation()
  const attrs = contract.attributes
  const expiring = isExpiringSoon(attrs.end_date)
  const isActive = attrs.status === "active"

  return (
    <Card className={isActive ? "border-primary/40 bg-card/60 shadow-sm" : "border-border/60"}>
      <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            {t(CONTRACT_TYPE_LABELS[attrs.contract_type] ?? attrs.contract_type)}
            {isActive && <CheckCircle2 className="h-4 w-4 text-emerald-500 inline" />}
          </CardTitle>
          <Badge variant={STATUS_VARIANTS[attrs.status] ?? "secondary"}>
            {t(CONTRACT_STATUS_LABELS[attrs.status] ?? attrs.status)}
          </Badge>
          {expiring && (
            <Badge variant="destructive" className="gap-1 animate-pulse">
              <AlertTriangle className="h-3 w-3" />
              {t("contracts.expiring_soon")}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onEdit(contract)}><Pencil className="h-3.5 w-3.5" /></Button>
          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => onDelete(String(contract.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0 text-sm space-y-2">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div><span className="text-muted-foreground block">{t("contracts.start_date")}:</span><span className="font-medium">{attrs.start_date}</span></div>
          <div><span className="text-muted-foreground block">{t("contracts.end_date")}:</span><span className="font-medium">{attrs.end_date ?? t("contracts.indefinite")}</span></div>
          <div>
            <span className="text-muted-foreground block">{t("contracts.salary")}:</span>
            <span className="font-medium">
              {attrs.salary ? `${Number(attrs.salary).toLocaleString()} ${attrs.salary_currency || "COP"}` : "—"}
              {attrs.salary_type && ` (${t(SALARY_TYPE_LABELS[attrs.salary_type])})`}
            </span>
          </div>
          <div><span className="text-muted-foreground block">{t("contracts.church")}:</span><span className="font-medium">{attrs.church?.data?.name ?? "—"}</span></div>
        </div>
        {attrs.benefits && attrs.benefits.length > 0 && (
          <div className="pt-1">
            <span className="text-xs text-muted-foreground block mb-1">{t("contracts.benefits")}:</span>
            <div className="flex flex-wrap gap-1">
              {attrs.benefits.map((b, i) => (<Badge key={i} variant="outline" className="text-xs font-normal">{b}</Badge>))}
            </div>
          </div>
        )}
        {attrs.notes && <p className="text-xs text-muted-foreground italic pt-1">{attrs.notes}</p>}
      </CardContent>
    </Card>
  )
}
