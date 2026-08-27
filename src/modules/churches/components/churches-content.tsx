'use client'

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GitFork, Plus, SettingsIcon } from "lucide-react"
import { DataTable, DataTableFilter } from "@/components/data-table"
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries"
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations"
import { Filters } from "@/modules/churches/types"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { PERMISSIONS } from "@/lib/permissions"
import { getChurchColumns } from "@/modules/churches/components/church-columns"
import { useTranslation } from "@/context/i18n-context"

export default function ChurchesContent() {
  const router = useRouter()
  const { t } = useTranslation()
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission(PERMISSIONS.CHURCHES.EDIT)
  const canDelete = permissions.hasPermission(PERMISSIONS.CHURCHES.DELETE)

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { destroy } = useChurchesMutations()
  const { data: churchesData, isLoading } = useChurches(filtersData)
  const churches = useMemo(() => churchesData?.data || [], [churchesData])
  const columns = useMemo(() => getChurchColumns(t), [t])

  const handleDelete = async (id: number | string) => {
    await destroy.mutateAsync(id)
  }

  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: t("churches.filters.status"),
      value: (filtersData.status as string) ?? 'all',
      onChange: (value) => setFiltersData(prev => ({
        ...prev,
        status: value === 'all' ? undefined : value,
        page: 1,
      })),
      options: [
        { label: t("churches.filters.status_all"), value: "all" },
        { label: t("churches.statuses.active"), value: "active" },
        { label: t("churches.statuses.development"), value: "development" },
        { label: t("churches.statuses.inactive"), value: "inactive" },
        { label: t("churches.statuses.closed"), value: "closed" },
      ]
    },
    {
      key: "type",
      label: t("churches.filters.type"),
      value: (filtersData.type as string) ?? 'all',
      onChange: (value) => setFiltersData(prev => ({
        ...prev,
        type: value === 'all' ? undefined : value,
        page: 1,
      })),
      options: [
        { label: t("churches.filters.type_all"), value: "all" },
        { label: t("churches.types.church"), value: "church" },
        { label: t("churches.types.child_church"), value: "child_church" },
        { label: t("churches.types.cell"), value: "cell" },
        { label: t("churches.types.preaching_point"), value: "preaching_point" },
        { label: t("churches.types.mission_field"), value: "mission_field" },
      ]
    }
  ]

  return (
    <>
      <DataTable
        columns={columns}
        data={churches}
        filters={filters}
        searchPlaceholder={t("churches.table.search_placeholder")}
        onSearchChange={(value) => setFiltersData(prev => ({ ...prev, search: value, page: 1 }))}
        loading={isLoading}
        onEdit={canEdit ? (row) => router.push(`/churches/${row.id}/edit`) : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={() => setFiltersData(prev => ({ ...prev }))}
        showConfirmOnDelete={true}
        enableSelection={false}
        enableSorting={true}
        onRowClick={(item) => router.push(`/churches/${item.id}`)}
        timestamps
        pagination={{
          page: filtersData.page ?? 1,
          pageSize: filtersData.perPage ?? 10,
          total: churchesData?.meta?.total ?? 0,
          onPageChange: (page) => setFiltersData(prev => ({ ...prev, page })),
          onPageSizeChange: (perPage) => setFiltersData(prev => ({ ...prev, perPage, page: 1 })),
        }}
        actions={canEdit ? (row) => (
          <div className="z-10">
            <Button
              variant="ghost"
              type="button"
              size="sm"
              aria-label={t("churches.form.config_title")}
              title={`${t("churches.form.config_title")} ${row.attributes.name}`}
              onClick={(e) => {
                e.stopPropagation()
                router.push(`/churches/${row.id}/configuration`)
              }}
            >
              <SettingsIcon />
            </Button>
          </div>
        ) : undefined}
        toolbar={
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/churches/tree">
                <GitFork className="mr-2 h-4 w-4" />
                {t("churches.tree.btn_view_tree")}
              </Link>
            </Button>
            <PermissionGuard permissions={[PERMISSIONS.CHURCHES.CREATE]}>
              <Button asChild>
                <Link href="/churches/create">
                  <Plus className="mr-2 h-4 w-4" />
                  {t("churches.form.btn_new")}
                </Link>
              </Button>
            </PermissionGuard>
          </div>
        }
      />
    </>
  )
}
