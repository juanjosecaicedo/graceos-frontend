"use client"

import { Calendar, CheckCircle2, Clock, Palmtree } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { VacationBalance } from "../types"

interface Props {
  balance?: VacationBalance
  isLoading?: boolean
  personName?: string
  className?: string
}

export function VacationBalanceCard({ balance, isLoading, personName, className = "" }: Props) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3"><Skeleton className="h-5 w-1/3 mb-2" /><Skeleton className="h-4 w-1/2" /></CardHeader>
        <CardContent>
          <Skeleton className="h-10 mb-4" />
          <div className="grid grid-cols-4 gap-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
        </CardContent>
      </Card>
    )
  }

  if (!balance) return null

  const entitled = balance.entitled_days ?? 0
  const used = balance.used_days ?? 0
  const remaining = balance.remaining_days ?? 0
  const percentUsed = entitled > 0 ? Math.min(100, Math.round((used / entitled) * 100)) : 0

  const metrics = [
    { label: t("absences.vacation_balance.entitled"), value: entitled, hint: `${balance.days_per_year}d/${t("absences.vacation_balance.year")}`, icon: <Calendar className="h-3 w-3" />, tone: "bg-card", text: "text-foreground" },
    { label: t("absences.vacation_balance.used"), value: used, hint: t("absences.statuses.approved"), icon: <CheckCircle2 className="h-3 w-3 text-amber-500" />, tone: "bg-amber-500/[0.03] border-amber-500/20", text: "text-amber-600 dark:text-amber-400" },
    { label: t("absences.vacation_balance.pending"), value: balance.pending_days ?? 0, hint: t("absences.statuses.requested"), icon: <Clock className="h-3 w-3 text-purple-500" />, tone: "bg-purple-500/[0.03] border-purple-500/20", text: "text-purple-600 dark:text-purple-400" },
    { label: t("absences.vacation_balance.remaining"), value: remaining, hint: t("absences.vacation_balance.available"), icon: <Palmtree className="h-3 w-3 text-emerald-500" />, tone: "bg-emerald-500/[0.03] border-emerald-500/20", text: "text-emerald-600 dark:text-emerald-400" },
  ]

  return (
    <Card className={`overflow-hidden border shadow-xs ${className}`}>
      <CardHeader className="pb-4 bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Palmtree className="h-5 w-5 text-amber-500" />
              <CardTitle className="text-base font-semibold">{t("absences.vacation_balance.title")}</CardTitle>
            </div>
            {personName && (
              <CardDescription className="text-xs">
                {personName} • {balance.months_worked} {t("absences.vacation_balance.months_worked")}
              </CardDescription>
            )}
          </div>
          <Badge variant={remaining > 0 ? "outline" : "destructive"} className="text-xs font-semibold px-2.5 py-0.5">
            {remaining} {t("absences.vacation_balance.days_remaining")}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-muted-foreground">
            <span>{t("absences.vacation_balance.used_percent")}</span>
            <span>{percentUsed}%</span>
          </div>
          <Progress value={percentUsed} className="h-2 bg-muted" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {metrics.map((m, i) => (
            <div key={i} className={`rounded-lg border p-3 text-center space-y-1 ${m.tone}`}>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{m.label}</span>
              <div className={`text-xl font-bold ${m.text}`}>{m.value}</div>
              <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">{m.icon}{m.hint}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
