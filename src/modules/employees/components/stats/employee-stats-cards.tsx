"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, UserCheck, Briefcase, Building2 } from "lucide-react"
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries"
import { useTranslation } from "@/context/i18n-context"

export function EmployeeStatsCards() {
  const { t } = useTranslation()
  const { data, isLoading } = useEmployees({ page: 1, per_page: 1 })
  const meta = data?.meta

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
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

  const totalEmployees = meta?.total_employees ?? meta?.total ?? 0
  const activeEmployees = meta?.active_employees ?? 0
  const totalDepartments = meta?.total_departments ?? 0
  const activePercentage =
    totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 100

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Empleados */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("employees.stats.total_employees")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <Briefcase className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {totalEmployees}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20"
            >
              {t("employees.stats.staff_badge")}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("employees.stats.registered_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 2: Empleados Activos */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-emerald-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("employees.stats.active")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <UserCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {activeEmployees}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
            >
              {activePercentage}% {t("employees.stats.active_badge")}
            </Badge>
          </div>
          <Progress value={activePercentage} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("employees.stats.active_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 3: Departamentos */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-purple-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("employees.stats.departments")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
            <Building2 className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {totalDepartments}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25"
            >
              {t("employees.stats.areas_badge")}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("employees.stats.departments_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 4: Total en Consulta */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-blue-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("employees.stats.total_list")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
            <Users className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {meta?.total ?? 0}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
            >
              {t("employees.stats.records_badge")}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("employees.stats.total_desc")}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
