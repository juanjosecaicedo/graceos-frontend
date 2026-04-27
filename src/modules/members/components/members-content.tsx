"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { Plus } from "lucide-react"
import { usePermissions } from "@/components/auth/permission-guard"
import { useMembers } from "@/modules/members/hooks/useMembersQueries"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { getColumns } from "./member-columns"
import { MemberStatsCards } from "./stats/member-stats-cards"
import { Filters } from "@/modules/members/types/members"
import { useTranslation } from "@/context/i18n-context"

export const MembersContent = () => {
  const router = useRouter()
  const { hasPermission } = usePermissions()
  const { t } = useTranslation()

  const [filters, setFilters] = useState<Filters>({
    status: "all",
    spiritualLevel: "all",
    employee: "all",
    churchId: undefined,
    search: undefined
  })

  const { data, isLoading, refetch } = useMembers({
    ...filters,
    page: 1,
    perPage: 100, // Matching current logic or increasing for better UX
  })

  const { destroy } = useMembersMutations()

  const canEdit = hasPermission("edit_members")
  const canDelete = hasPermission("delete_members")

  const members = data?.data || []

  // Handlers
  const handleEdit = (member: any) => {
    router.push(`/members/${member.id}/edit`)
  }

  const handleDelete = async (memberId: string | number) => {
    await destroy.mutateAsync(memberId)
  }

  // Filter options for DataTable
  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("members.filters.status"),
      value: filters.status || "all",
      onChange: (value) => setFilters(prev => ({ ...prev, status: value })),
      options: [
        { label: t("members.filters.all_status"), value: "all" },
        { label: t("members.filters.active"), value: "activo" },
        { label: t("members.filters.inactive"), value: "inactivo" },
        { label: t("members.filters.transferred"), value: "transferido" }
      ]
    },
    {
      key: "spiritualLevel",
      label: t("members.filters.spiritual_level"),
      value: filters.spiritualLevel || "all",
      onChange: (value) => setFilters(prev => ({ ...prev, spiritualLevel: value })),
      options: [
        { label: t("members.filters.all_levels"), value: "all" },
        { label: t("members.filters.new_believer"), value: "new_believer" },
        { label: t("members.filters.growing"), value: "growing" },
        { label: t("members.filters.mature"), value: "mature" },
        { label: t("members.filters.leader"), value: "leader" }
      ]
    },
    {
      key: "employee",
      label: t("members.filters.type"),
      value: filters.employee || "all",
      onChange: (value) => setFilters(prev => ({ ...prev, employee: value })),
      options: [
        { label: t("members.filters.all_types"), value: "all" },
        { label: t("members.filters.employees"), value: "employee" },
        { label: t("members.filters.only_members"), value: "member" }
      ]
    }
  ]

  // The client-side filtering logic from the original page is kept here
  // because the API might not support all these filters yet or for backward compatibility
  // with how the app was working.
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesStatus = filters.status === "all" || member.status === filters.status
      const matchesLevel = filters.spiritualLevel === "all" || member.spiritualLevel === filters.spiritualLevel
      const matchesEmployee =
        filters.employee === "all" ||
        (filters.employee === "employee" && member.isEmployee) ||
        (filters.employee === "member" && !member.isEmployee)
      return matchesStatus && matchesLevel && matchesEmployee
    })
  }, [members, filters])

  return (
    <div className="space-y-6">
      <MemberStatsCards churchId={filters.churchId} />

      <DataTable
        columns={getColumns(t)}
        data={filteredMembers}
        searchKey="firstName"
        searchPlaceholder={t("members.filters.search")}
        filters={dataTableFilters}
        loading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        enableColumnVisibility={true}
        onRefresh={refetch}
        onChangeChurch={(churchId) => setFilters(prev => ({ ...prev, churchId: churchId ? Number(churchId) : undefined }))}
        onSearchChange={(search) => setFilters(prev => ({ ...prev, search }))}
        toolbar={
          <div className="flex gap-2">
            <Button onClick={() => router.push("/members/create")}>
              <Plus className="mr-2 h-4 w-4" />
              {t("members.actions.new_member")}
            </Button>
          </div>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("members.messages.empty_message")}
      />
    </div>
  )
}
