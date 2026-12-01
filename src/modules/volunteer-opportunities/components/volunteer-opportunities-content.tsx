"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { useAuth } from "@/context/auth-context"
import { PERMISSIONS } from "@/lib/permissions"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { VolunteerOpportunityFilters, VolunteerOpportunityResource, VolunteerOpportunityStatus } from "@/modules/volunteer-opportunities/types"
import { useVolunteerOpportunities, useVolunteerOpportunitySettings } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunities"
import { useVolunteerOpportunitiesMutations } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunitiesMutations"
import { getVolunteerOpportunityColumns } from "./volunteer-opportunity-columns"
import { VolunteeringDisabledBanner } from "./volunteering-disabled-banner"
import { useTranslation } from "@/context/i18n-context"

const VOLUNTEER_OPPORTUNITIES_SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "open", "closed", "completed", "cancelled"] },
} as const

export function VolunteerOpportunitiesContent() {
  const router = useRouter()
  const { t, locale } = useTranslation()
  const { hasPermission } = useAuth()

  const urlState = useTableUrlState({ schema: VOLUNTEER_OPPORTUNITIES_SCHEMA, defaultPage: 1, defaultPageSize: 10 })

  const filters: VolunteerOpportunityFilters = useMemo(
    () => ({
      search: urlState.search || undefined,
      page: urlState.page,
      per_page: urlState.perPage,
      status: urlState.filters.status === "all" ? undefined : (urlState.filters.status as VolunteerOpportunityStatus),
    }),
    [urlState.search, urlState.page, urlState.perPage, urlState.filters.status],
  )

  const { data, isLoading } = useVolunteerOpportunities(filters)
  const { data: settings } = useVolunteerOpportunitySettings()
  const { deleteOpportunity } = useVolunteerOpportunitiesMutations()

  const opportunities = useMemo(() => data?.data ?? [], [data])
  const columns = useMemo(() => getVolunteerOpportunityColumns(t), [t])

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("volunteering.opportunities.filters.status"),
      value: urlState.filters.status,
      onChange: (value) => urlState.setFilter("status", value),
      options: [
        { label: t("volunteering.opportunities.filters.all_status"), value: "all" },
        { label: t("volunteering.opportunities.status.open"), value: "open" },
        { label: t("volunteering.opportunities.status.closed"), value: "closed" },
        { label: t("volunteering.opportunities.status.completed"), value: "completed" },
        { label: t("volunteering.opportunities.status.cancelled"), value: "cancelled" },
      ],
    },
  ]

  return (
    <div className="space-y-6">
      {settings && !settings.volunteering_enabled && <VolunteeringDisabledBanner />}
      <DataTable
        columns={columns} data={opportunities} loading={isLoading}
        filters={dataTableFilters} onResetFilters={urlState.resetFilters}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        onRowClick={(item: VolunteerOpportunityResource) => router.push(`/${locale}/volunteering/${item.id}`)}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        onEdit={hasPermission(PERMISSIONS.VOLUNTEER_OPPORTUNITIES.EDIT) ? (item: VolunteerOpportunityResource) => router.push(`/${locale}/volunteering/${item.id}/edit`) : undefined}
        onDelete={hasPermission(PERMISSIONS.VOLUNTEER_OPPORTUNITIES.DELETE) ? async (id: string) => { await deleteOpportunity.mutateAsync(id) } : undefined}
        showConfirmOnDelete emptyMessage={t("volunteering.opportunities.messages.empty")}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_OPPORTUNITIES.CREATE]}>
            <Button asChild><Link href={`/${locale}/volunteering/create`}><Plus className="mr-2 h-4 w-4" />{t("volunteering.opportunities.form.btn_new")}</Link></Button>
          </PermissionGuard>
        }
      />
    </div>
  )
}
