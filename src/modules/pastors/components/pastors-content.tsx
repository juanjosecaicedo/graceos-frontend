"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { useTranslation } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { usePastorsMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import { usePastors } from "@/modules/pastors/hooks/usePastorsQueries"
import { PASTORAL_ROLE_LABELS, PASTORAL_ROLES, PastorFilters, PastorResource } from "@/modules/pastors/types"
import { getPastorColumns } from "./pastor-columns"
import { PastorStatsCards } from "./stats/pastor-stats-cards"

const PASTORS_TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "inactive", "retired", "suspended", "on_leave"] },
  pastoral_role: { type: "string", defaultValue: "all", allowedValues: ["all", ...PASTORAL_ROLES] },
  church_id: { type: "number" },
} as const

export function PastorsContent() {
  const router = useRouter()
  const { t, locale } = useTranslation()

  const urlState = useTableUrlState({
    schema: PASTORS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 15, allowedPageSizes: [5, 10, 15, 25, 50],
  })

  const filters: PastorFilters = useMemo(
    () => ({
      page: urlState.page, perPage: urlState.perPage, search: urlState.search || undefined,
      status: urlState.filters.status === "all" ? undefined : urlState.filters.status,
      pastoral_role: urlState.filters.pastoral_role === "all" ? undefined : urlState.filters.pastoral_role,
      church_id: urlState.filters.church_id,
    }),
    [urlState.page, urlState.perPage, urlState.search, urlState.filters],
  )

  const { data, isLoading, refetch } = usePastors(filters)
  const { destroy } = usePastorsMutations()
  const pastors = data?.data ?? []
  const meta = data?.meta

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status", label: t("pastors.filters.status"), value: urlState.filters.status,
      onChange: (v) => urlState.setFilter("status", v),
      options: [
        { label: t("pastors.filters.all_status"), value: "all" },
        { label: t("pastors.filters.active"), value: "active" },
        { label: t("pastors.filters.inactive"), value: "inactive" },
        { label: t("pastors.filters.retired"), value: "retired" },
        { label: t("pastors.filters.suspended"), value: "suspended" },
        { label: t("pastors.filters.on_leave"), value: "on_leave" },
      ],
    },
    {
      key: "pastoral_role", label: t("pastors.filters.role"), value: urlState.filters.pastoral_role,
      onChange: (v) => urlState.setFilter("pastoral_role", v),
      options: [
        { label: t("pastors.filters.all_roles"), value: "all" },
        ...PASTORAL_ROLES.map((r) => ({ value: r, label: t(PASTORAL_ROLE_LABELS[r]) })),
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PastorStatsCards churchId={urlState.filters.church_id} />
      <DataTable
        columns={getPastorColumns(t, locale)} data={pastors} searchKey="id"
        searchPlaceholder={t("pastors.filters.search")}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        filters={dataTableFilters} onResetFilters={urlState.resetFilters}
        loading={isLoading}
        onEdit={(p: PastorResource) => router.push(`/pastors/${p.id}/edit`)}
        onDelete={async (id: string) => { await destroy.mutateAsync(id) }}
        showConfirmOnDelete enableColumnVisibility onRefresh={refetch}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(churchId) => urlState.setFilter("church_id", churchId)}
        onRowClick={(p: PastorResource) => router.push(`/pastors/${p.id}`)}
        pagination={meta ? { page: urlState.page, pageSize: urlState.perPage, total: meta.total, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize } : undefined}
        toolbar={
          <PermissionGuard permissions={["create_pastors"]}>
            <Button size="sm" onClick={() => router.push("/pastors/create")}><Plus data-icon="inline-start" />{t("pastors.actions.new_pastor")}</Button>
          </PermissionGuard>
        }
        enableSorting emptyMessage={t("pastors.messages.empty")}
      />
    </div>
  )
}
