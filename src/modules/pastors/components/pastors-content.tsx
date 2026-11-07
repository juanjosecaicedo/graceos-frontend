"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { useTranslation } from "@/context/i18n-context"
import { usePastorsMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import { usePastors } from "@/modules/pastors/hooks/usePastorsQueries"
import {
  PASTORAL_ROLE_LABELS,
  PASTORAL_ROLES,
  PastorFilters,
  PastorResource,
} from "@/modules/pastors/types"
import { getPastorColumns } from "./pastor-columns"
import { PastorStatsCards } from "./stats/pastor-stats-cards"

export function PastorsContent() {
  const router = useRouter()
  const { t, locale } = useTranslation()

  const [filters, setFilters] = useState<PastorFilters>({})
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)

  const { data, isLoading, refetch } = usePastors({ ...filters, page, perPage })
  const { destroy } = usePastorsMutations()

  const pastors = data?.data ?? []
  const meta = data?.meta

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("pastors.filters.status"),
      value: filters.status ?? "all",
      onChange: (v) => { setPage(1); setFilters((p) => ({ ...p, status: v === "all" ? undefined : v })) },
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
      key: "pastoral_role",
      label: t("pastors.filters.role"),
      value: filters.pastoral_role ?? "all",
      onChange: (v) => { setPage(1); setFilters((p) => ({ ...p, pastoral_role: v === "all" ? undefined : v })) },
      options: [
        { label: t("pastors.filters.all_roles"), value: "all" },
        ...PASTORAL_ROLES.map((r) => ({ value: r, label: t(PASTORAL_ROLE_LABELS[r]) })),
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PastorStatsCards churchId={filters.church_id} />

      <DataTable
        columns={getPastorColumns(t, locale)}
        data={pastors}
        searchKey="id"
        searchPlaceholder={t("pastors.filters.search")}
        filters={dataTableFilters}
        loading={isLoading}
        onEdit={(p: PastorResource) => router.push(`/pastors/${p.id}/edit`)}
        onDelete={async (id: string) => { await destroy.mutateAsync(id) }}
        showConfirmOnDelete
        enableColumnVisibility
        onRefresh={refetch}
        onSearchChange={(s) => { setPage(1); setFilters((p) => ({ ...p, search: s || undefined })) }}
        onChangeChurch={(churchId) => { setPage(1); setFilters((p) => ({ ...p, church_id: churchId })) }}
        onRowClick={(p: PastorResource) => router.push(`/pastors/${p.id}`)}
        pagination={meta ? { page, pageSize: perPage, total: meta.total, onPageChange: setPage, onPageSizeChange: (s) => { setPerPage(s); setPage(1) } } : undefined}
        toolbar={
          <PermissionGuard permissions={["create_pastors"]}>
            <Button size="sm" onClick={() => router.push("/pastors/create")}>
              <Plus data-icon="inline-start" />
              {t("pastors.actions.new_pastor")}
            </Button>
          </PermissionGuard>
        }
        enableSorting
        emptyMessage={t("pastors.messages.empty")}
      />
    </div>
  )
}
