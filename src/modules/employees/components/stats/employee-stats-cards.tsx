"use client"

import { Briefcase, Building2, UserCheck, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries"

export function EmployeeStatsCards({ churchId }: { churchId?: number }) {
  const { t } = useTranslation()
  const { data, isLoading } = useEmployees({ page: 1, per_page: 1, church_id: churchId })
  const meta = data?.meta

  const totalEmployees = meta?.total_employees ?? meta?.total ?? 0
  const activeEmployees = meta?.active_employees ?? 0
  const totalDepartments = meta?.total_departments ?? 0
  const activePct = totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={Briefcase}
        label={t("employees.stats.total_employees")}
        value={totalEmployees}
        note={t("employees.stats.registered_desc")}
      />
      <StatCard
        icon={UserCheck}
        label={t("employees.stats.active")}
        value={activeEmployees}
        highlight={`${activePct}%`}
        tone="positive"
        note={t("employees.stats.active_desc")}
      />
      <StatCard
        icon={Building2}
        label={t("employees.stats.departments")}
        value={totalDepartments}
        note={t("employees.stats.departments_desc")}
      />
      <StatCard
        icon={Users}
        label={t("employees.stats.total_list")}
        value={meta?.total ?? 0}
        note={t("employees.stats.total_desc")}
      />
    </StatCardsGrid>
  )
}
