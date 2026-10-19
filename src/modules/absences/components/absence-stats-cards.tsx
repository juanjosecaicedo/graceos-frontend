"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { AbsenceStatistics } from "../types"
import { Palmtree, Stethoscope, Clock, AlertCircle } from "lucide-react"

interface AbsenceStatsCardsProps {
  stats?: AbsenceStatistics
  isLoading?: boolean
}

export function AbsenceStatsCards({ stats, isLoading }: AbsenceStatsCardsProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const onVacation = stats?.on_vacation_today ?? 0
  const ill = stats?.ill_today ?? 0
  const otherLeave = stats?.other_leave_today ?? 0
  const pending = stats?.pending_requests ?? 0

  const totalAbsentsToday = onVacation + ill + otherLeave
  const vacationPct = totalAbsentsToday > 0 ? Math.round((onVacation / totalAbsentsToday) * 100) : (onVacation > 0 ? 100 : 0)
  const illPct = totalAbsentsToday > 0 ? Math.round((ill / totalAbsentsToday) * 100) : (ill > 0 ? 100 : 0)
  const otherPct = totalAbsentsToday > 0 ? Math.round((otherLeave / totalAbsentsToday) * 100) : (otherLeave > 0 ? 100 : 0)

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: De Vacaciones Hoy */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-amber-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("absences.stats.on_vacation_today")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Palmtree className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{onVacation}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25">
              {onVacation} {t("absences.stats.people")}
            </Badge>
          </div>
          <Progress value={vacationPct} className="h-1.5" indicatorClassName="bg-amber-500" />
          <p className="text-xs text-muted-foreground">{t("absences.stats.on_vacation_desc")}</p>
        </CardContent>
      </Card>

      {/* Card 2: Incapacidad / Enfermedad */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-rose-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("absences.stats.ill_today")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center shrink-0">
            <Stethoscope className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{ill}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25">
              {ill} {t("absences.stats.people")}
            </Badge>
          </div>
          <Progress value={illPct} className="h-1.5" indicatorClassName="bg-rose-500" />
          <p className="text-xs text-muted-foreground">{t("absences.stats.ill_desc")}</p>
        </CardContent>
      </Card>

      {/* Card 3: Otros Permisos Hoy */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-blue-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("absences.stats.other_leave_today")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
            <Clock className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{otherLeave}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25">
              {otherLeave} {t("absences.stats.people")}
            </Badge>
          </div>
          <Progress value={otherPct} className="h-1.5" indicatorClassName="bg-blue-500" />
          <p className="text-xs text-muted-foreground">{t("absences.stats.other_desc")}</p>
        </CardContent>
      </Card>

      {/* Card 4: Solicitudes Pendientes */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-purple-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("absences.stats.pending_requests")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
            <AlertCircle className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{pending}</span>
            <Badge
              variant="outline"
              className={`text-[11px] font-medium ${
                pending > 0
                  ? "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30 font-semibold"
                  : "bg-muted text-muted-foreground border-border"
              }`}
            >
              {pending > 0 ? t("absences.stats.requires_action") : t("absences.stats.up_to_date")}
            </Badge>
          </div>
          <Progress
            value={pending > 0 ? Math.min(100, pending * 20) : 0}
            className="h-1.5"
            indicatorClassName={pending > 0 ? "bg-purple-500" : "bg-muted"}
          />
          <p className="text-xs text-muted-foreground">{t("absences.stats.pending_desc")}</p>
        </CardContent>
      </Card>
    </div>
  )
}
