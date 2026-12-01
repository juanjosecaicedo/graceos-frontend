"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { useEmployeesMutations } from "@/modules/employees/hooks/useEmployeesMutations"
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries"
import { EmployeeFilters, EmployeeResource } from "@/modules/employees/types"
import { getEmployeeColumns } from "./employee-columns"
import { EmployeeStatsCards } from "./stats/employee-stats-cards"

const EMPLOYEES_TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "inactive", "terminated", "on_leave"] },
  church_id: { type: "number" },
} as const

export function EmployeesContent() {
  const router = useRouter()
  const { t, locale } = useTranslation()

  const urlState = useTableUrlState({
    schema: EMPLOYEES_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  })

  const filters: EmployeeFilters = useMemo(
    () => ({
      page: urlState.page,
      per_page: urlState.perPage,
      search: urlState.search || undefined,
      status: urlState.filters.status === "all" ? undefined : urlState.filters.status,
      church_id: urlState.filters.church_id,
    }),
    [urlState.page, urlState.perPage, urlState.search, urlState.filters],
  )

  const { data, isLoading, refetch } = useEmployees(filters)
  const { destroy } = useEmployeesMutations()

  const employees = data?.data ?? []
  const meta = data?.meta

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("employees.filters.status"),
      value: urlState.filters.status,
      onChange: (v) => urlState.setFilter("status", v),
      options: [
        { label: t("employees.filters.all_status"), value: "all" },
        { label: t("employees.statuses.active"), value: "active" },
        { label: t("employees.statuses.inactive"), value: "inactive" },
        { label: t("employees.statuses.terminated"), value: "terminated" },
        { label: t("employees.statuses.on_leave"), value: "on_leave" },
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <EmployeeStatsCards churchId={urlState.filters.church_id} />
      <DataTable
        columns={getEmployeeColumns(t, locale)} data={employees} searchKey="id"
        searchPlaceholder={t("employees.filters.search")}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        filters={dataTableFilters} onResetFilters={urlState.resetFilters}
        loading={isLoading}
        onEdit={(e: EmployeeResource) => router.push(`/employees/${e.id}/edit`)}
        onDelete={async (id: string) => { await destroy.mutateAsync(id) }}
        showConfirmOnDelete enableColumnVisibility onRefresh={refetch}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(churchId) => urlState.setFilter("church_id", churchId)}
        onRowClick={(e: EmployeeResource) => router.push(`/employees/${e.id}`)}
        pagination={meta ? { page: urlState.page, pageSize: urlState.perPage, total: meta.total, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize } : undefined}
        toolbar={
          <PermissionGuard permissions={["create_employees"]}>
            <Button size="sm" onClick={() => router.push("/employees/create")}><Plus data-icon="inline-start" />{t("employees.actions.new_employee")}</Button>
          </PermissionGuard>
        }
        enableSorting emptyMessage={t("employees.messages.empty")}
      />
    </div>
  )
}
