"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "@/context/i18n-context"
import { VacationBalance } from "../types"
import { Palmtree, Calendar, Clock, CheckCircle2 } from "lucide-react"

interface VacationBalanceCardProps {
  balance?: VacationBalance
  isLoading?: boolean
  personName?: string
  className?: string
}

export function VacationBalanceCard({
  balance,
  isLoading,
  personName,
  className = "",
}: VacationBalanceCardProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <Card className={`animate-pulse ${className}`}>
        <CardHeader className="pb-3">
          <div className="h-5 bg-muted rounded w-1/3 mb-2" />
          <div className="h-4 bg-muted rounded w-1/2" />
        </CardHeader>
        <CardContent>
          <div className="h-10 bg-muted rounded mb-4" />
          <div className="grid grid-cols-4 gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!balance) return null

  const entitled = balance.entitled_days ?? 0
  const used = balance.used_days ?? 0
  const pending = balance.pending_days ?? 0
  const remaining = balance.remaining_days ?? 0
  const percentUsed = entitled > 0 ? Math.min(100, Math.round((used / entitled) * 100)) : 0

  return (
    <Card className={`overflow-hidden border shadow-xs ${className}`}>
      <CardHeader className="pb-4 bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Palmtree className="h-5 w-5 text-amber-500" />
              <CardTitle className="text-base font-semibold">
                {t("absences.vacation_balance.title")}
              </CardTitle>
            </div>
            {personName && (
              <CardDescription className="text-xs">
                {personName} • {balance.months_worked} {t("absences.vacation_balance.months_worked")}
              </CardDescription>
            )}
          </div>
          <Badge
            variant={remaining > 0 ? "outline" : "destructive"}
            className="text-xs font-semibold px-2.5 py-0.5"
          >
            {remaining} {t("absences.vacation_balance.days_remaining")}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-muted-foreground">
            <span>{t("absences.vacation_balance.used_percent")}</span>
            <span>{percentUsed}%</span>
          </div>
          <Progress value={percentUsed} className="h-2 bg-muted" />
        </div>

        {/* 4 Metrics grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="rounded-lg border bg-card p-3 text-center space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {t("absences.vacation_balance.entitled")}
            </span>
            <div className="text-xl font-bold text-foreground">{entitled}</div>
            <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
              <Calendar className="h-3 w-3" />
              {balance.days_per_year}d/{t("absences.vacation_balance.year")}
            </span>
          </div>

          <div className="rounded-lg border bg-amber-500/[0.03] border-amber-500/20 p-3 text-center space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-amber-700 dark:text-amber-400">
              {t("absences.vacation_balance.used")}
            </span>
            <div className="text-xl font-bold text-amber-600 dark:text-amber-400">{used}</div>
            <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-amber-500" />
              {t("absences.statuses.approved")}
            </span>
          </div>

          <div className="rounded-lg border bg-purple-500/[0.03] border-purple-500/20 p-3 text-center space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-purple-700 dark:text-purple-400">
              {t("absences.vacation_balance.pending")}
            </span>
            <div className="text-xl font-bold text-purple-600 dark:text-purple-400">{pending}</div>
            <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
              <Clock className="h-3 w-3 text-purple-500" />
              {t("absences.statuses.requested")}
            </span>
          </div>

          <div className="rounded-lg border bg-emerald-500/[0.03] border-emerald-500/20 p-3 text-center space-y-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {t("absences.vacation_balance.remaining")}
            </span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{remaining}</div>
            <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
              <Palmtree className="h-3 w-3 text-emerald-500" />
              {t("absences.vacation_balance.available")}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
