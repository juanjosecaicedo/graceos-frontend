"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { Plus } from "lucide-react"
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries"
import { useEmployeesMutations } from "@/modules/employees/hooks/useEmployeesMutations"
import { getEmployeeColumns } from "./employee-columns"
import { EmployeeStatsCards } from "./stats/employee-stats-cards"
import { EmployeeFilters, EmployeeResource } from "@/modules/employees/types"
import { useTranslation } from "@/context/i18n-context"
import { PermissionGuard } from "@/components/auth/permission-guard"

export function EmployeesContent() {
  const router = useRouter()
  const { t } = useTranslation()

  const [filters, setFilters] = useState<EmployeeFilters>({
    status: undefined,
    department: undefined,
    search: undefined,
  })

  const [page, setPage] = useState(1)
  const perPage = 15

  const { data, isLoading, refetch } = useEmployees({
    ...filters,
    page,
    per_page: perPage,
  })
  const { destroy } = useEmployeesMutations()

  const employees = data?.data ?? []
  const meta = data?.meta

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("employees.filters.status"),
      value: filters.status ?? "all",
      onChange: (value) =>
        setFilters((prev) => ({
          ...prev,
          status: value === "all" ? undefined : value,
        })),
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
      <EmployeeStatsCards />

      <DataTable
        columns={getEmployeeColumns(t)}
        data={employees}
        searchKey="id"
        searchPlaceholder={t("employees.filters.search")}
        filters={dataTableFilters}
        loading={isLoading}
        onEdit={(employee: EmployeeResource) =>
          router.push(`/employees/${employee.id}/edit`)
        }
        onDelete={async (id: string) => {
          await destroy.mutateAsync(id)
        }}
        showConfirmOnDelete
        enableColumnVisibility
        onRefresh={refetch}
        onSearchChange={(search) =>
          setFilters((prev) => ({ ...prev, search: search || undefined }))
        }
        onChangeChurch={(churchId) =>
          setFilters((prev) => ({ ...prev, church_id: churchId }))
        }
        onRowClick={(employee: EmployeeResource) =>
          router.push(`/employees/${employee.id}`)
        }
        pagination={
          meta
            ? {
                page,
                pageSize: perPage,
                total: meta.total,
                onPageChange: setPage,
                onPageSizeChange: () => {},
              }
            : undefined
        }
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
