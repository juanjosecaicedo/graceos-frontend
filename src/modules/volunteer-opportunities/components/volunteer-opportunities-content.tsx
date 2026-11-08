"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { useAuth } from "@/context/auth-context"
import { PERMISSIONS } from "@/lib/permissions"
import { VolunteerOpportunityResource, VolunteerOpportunityFilters } from "@/modules/volunteer-opportunities/types"
import { useVolunteerOpportunities, useVolunteerOpportunitySettings } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunities"
import { useVolunteerOpportunitiesMutations } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunitiesMutations"
import { getVolunteerOpportunityColumns } from "./volunteer-opportunity-columns"
import { VolunteeringDisabledBanner } from "./volunteering-disabled-banner"
import { useTranslation } from "@/context/i18n-context"

export function VolunteerOpportunitiesContent() {
  const router = useRouter()
  const { t, locale } = useTranslation()
  const { hasPermission } = useAuth()

  const [filters, setFilters] = useState<VolunteerOpportunityFilters>({
    search: "",
    page: 1,
    per_page: 10,
  })

  const { data, isLoading } = useVolunteerOpportunities(filters)
  const { data: settings } = useVolunteerOpportunitySettings()
  const { deleteOpportunity } = useVolunteerOpportunitiesMutations()

  const opportunities = useMemo(() => data?.data ?? [], [data])
  const columns = useMemo(() => getVolunteerOpportunityColumns(t), [t])

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("volunteering.opportunities.filters.status"),
      value: filters.status ?? "all",
      onChange: (value) =>
        setFilters((prev) => ({ ...prev, status: value === "all" ? undefined : (value as VolunteerOpportunityFilters["status"]), page: 1 })),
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
        columns={columns}
        data={opportunities}
        loading={isLoading}
        filters={dataTableFilters}
        onSearchChange={(value) => setFilters((prev) => ({ ...prev, search: value || undefined, page: 1 }))}
        onRowClick={(item: VolunteerOpportunityResource) => router.push(`/${locale}/volunteering/${item.id}`)}
        pagination={{
          page: data?.meta?.current_page ?? 1,
          pageSize: data?.meta?.per_page ?? 10,
          total: data?.meta?.total ?? 0,
          onPageChange: (page) => setFilters((prev) => ({ ...prev, page })),
          onPageSizeChange: (per_page) => setFilters((prev) => ({ ...prev, per_page })),
        }}
        onEdit={
          hasPermission(PERMISSIONS.VOLUNTEER_OPPORTUNITIES.EDIT)
            ? (item: VolunteerOpportunityResource) => router.push(`/${locale}/volunteering/${item.id}/edit`)
            : undefined
        }
        onDelete={
          hasPermission(PERMISSIONS.VOLUNTEER_OPPORTUNITIES.DELETE)
            ? async (id: string) => { await deleteOpportunity.mutateAsync(id) }
            : undefined
        }
        showConfirmOnDelete
        emptyMessage={t("volunteering.opportunities.messages.empty")}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_OPPORTUNITIES.CREATE]}>
            <Button asChild>
              <Link href={`/${locale}/volunteering/create`}>
                <Plus className="mr-2 h-4 w-4" />
                {t("volunteering.opportunities.form.btn_new")}
              </Link>
            </Button>
          </PermissionGuard>
        }
      />
    </div>
  )
}
