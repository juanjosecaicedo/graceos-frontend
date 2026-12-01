"use client"

import { AlertCircle, Clock, Palmtree, Stethoscope } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { AbsenceStatistics } from "../types"

interface Props {
  stats?: AbsenceStatistics
  isLoading?: boolean
}

export function AbsenceStatsCards({ stats, isLoading }: Props) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-28 rounded-md" /><Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-20 rounded-md" /><Skeleton className="h-1.5 w-full rounded-full" /><Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const vac = stats?.on_vacation_today ?? 0
  const ill = stats?.ill_today ?? 0
  const other = stats?.other_leave_today ?? 0
  const pending = stats?.pending_requests ?? 0
  const total = vac + ill + other
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0)
  const people = (n: number) => `${n} ${t("absences.stats.people")}`

  const items = [
    { title: t("absences.stats.on_vacation_today"), value: vac, badge: people(vac), desc: t("absences.stats.on_vacation_desc"), pct: pct(vac), icon: <Palmtree className="size-4" />, tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20", bar: "bg-amber-500" },
    { title: t("absences.stats.ill_today"), value: ill, badge: people(ill), desc: t("absences.stats.ill_desc"), pct: pct(ill), icon: <Stethoscope className="size-4" />, tone: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20", bar: "bg-rose-500" },
    { title: t("absences.stats.other_leave_today"), value: other, badge: people(other), desc: t("absences.stats.other_desc"), pct: pct(other), icon: <Clock className="size-4" />, tone: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20", bar: "bg-blue-500" },
    {
      title: t("absences.stats.pending_requests"),
      value: pending,
      badge: pending > 0 ? t("absences.stats.requires_action") : t("absences.stats.up_to_date"),
      desc: t("absences.stats.pending_desc"),
      pct: pending > 0 ? Math.min(100, pending * 20) : 0,
      icon: <AlertCircle className="size-4" />,
      tone: pending > 0 ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20" : "bg-muted text-muted-foreground border-border",
      bar: pending > 0 ? "bg-purple-500" : "bg-muted",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, idx) => (
        <Card key={idx} className="border-border/80 shadow-2xs hover:shadow-xs transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{item.title}</CardTitle>
            <div className={`size-9 rounded-xl border flex items-center justify-center shrink-0 ${item.tone}`}>{item.icon}</div>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold tracking-tight text-foreground">{item.value}</span>
              <Badge variant="outline" className={`text-[11px] font-medium ${item.tone}`}>{item.badge}</Badge>
            </div>
            <Progress value={item.pct} className="h-1.5" indicatorClassName={item.bar} />
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
