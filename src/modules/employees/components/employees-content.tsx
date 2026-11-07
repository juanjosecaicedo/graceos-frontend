"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { useEmployeesMutations } from "@/modules/employees/hooks/useEmployeesMutations"
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries"
import { EmployeeFilters, EmployeeResource } from "@/modules/employees/types"
import { getEmployeeColumns } from "./employee-columns"
import { EmployeeStatsCards } from "./stats/employee-stats-cards"

export function EmployeesContent() {
  const router = useRouter()
  const { t, locale } = useTranslation()

  const [filters, setFilters] = useState<EmployeeFilters>({})
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)

  const { data, isLoading, refetch } = useEmployees({ ...filters, page, per_page: perPage })
  const { destroy } = useEmployeesMutations()

  const employees = data?.data ?? []
  const meta = data?.meta

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("employees.filters.status"),
      value: filters.status ?? "all",
      onChange: (v) => { setPage(1); setFilters((p) => ({ ...p, status: v === "all" ? undefined : v })) },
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
      <EmployeeStatsCards churchId={filters.church_id} />

      <DataTable
        columns={getEmployeeColumns(t, locale)}
        data={employees}
        searchKey="id"
        searchPlaceholder={t("employees.filters.search")}
        filters={dataTableFilters}
        loading={isLoading}
        onEdit={(e: EmployeeResource) => router.push(`/employees/${e.id}/edit`)}
        onDelete={async (id: string) => { await destroy.mutateAsync(id) }}
        showConfirmOnDelete
        enableColumnVisibility
        onRefresh={refetch}
        onSearchChange={(s) => { setPage(1); setFilters((p) => ({ ...p, search: s || undefined })) }}
        onChangeChurch={(churchId) => { setPage(1); setFilters((p) => ({ ...p, church_id: churchId })) }}
        onRowClick={(e: EmployeeResource) => router.push(`/employees/${e.id}`)}
        pagination={meta ? { page, pageSize: perPage, total: meta.total, onPageChange: setPage, onPageSizeChange: (s) => { setPerPage(s); setPage(1) } } : undefined}
        toolbar={
          <PermissionGuard permissions={["create_employees"]}>
            <Button size="sm" onClick={() => router.push("/employees/create")}>
              <Plus data-icon="inline-start" />
              {t("employees.actions.new_employee")}
            </Button>
          </PermissionGuard>
        }
        enableSorting
        emptyMessage={t("employees.messages.empty")}
      />
    </div>
  )
}
