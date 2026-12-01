"use client"

import { Briefcase, Building2, UserCheck, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries"

export function EmployeeStatsCards({ churchId }: { churchId?: number }) {
  const { t } = useTranslation()
  const { data, isLoading } = useEmployees({ page: 1, per_page: 1, church_id: churchId })
  const meta = data?.meta

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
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

  const totalEmployees = meta?.total_employees ?? meta?.total ?? 0
  const activeEmployees = meta?.active_employees ?? 0
  const totalDepartments = meta?.total_departments ?? 0
  const activePct = totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 0

  const items = [
    { title: t("employees.stats.total_employees"), value: totalEmployees, badge: t("employees.stats.staff_badge"), desc: t("employees.stats.registered_desc"), pct: 100, icon: <Briefcase className="size-4" />, tone: "bg-primary/10 text-primary border-primary/20" },
    { title: t("employees.stats.active"), value: activeEmployees, badge: `${activePct}% ${t("employees.stats.active_badge")}`, desc: t("employees.stats.active_desc"), pct: activePct, icon: <UserCheck className="size-4" />, tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
    { title: t("employees.stats.departments"), value: totalDepartments, badge: t("employees.stats.areas_badge"), desc: t("employees.stats.departments_desc"), pct: 100, icon: <Building2 className="size-4" />, tone: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20" },
    { title: t("employees.stats.total_list"), value: meta?.total ?? 0, badge: t("employees.stats.records_badge"), desc: t("employees.stats.total_desc"), pct: 100, icon: <Users className="size-4" />, tone: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" },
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
            <Progress value={item.pct} className="h-1.5" />
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
