"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { Plus } from "lucide-react"
import { usePermissions } from "@/components/auth/permission-guard"
import { useMembers } from "@/modules/members/hooks/useMembersQueries"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { columns } from "./member-columns"
import { MemberStatsCards } from "./stats/member-stats-cards"
import { Filters } from "@/modules/members/types/members"

export const MembersContent = () => {
  const router = useRouter()
  const { hasPermission } = usePermissions()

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
      label: "Estado",
      value: filters.status || "all",
      onChange: (value) => setFilters(prev => ({ ...prev, status: value })),
      options: [
        { label: "Todos", value: "all" },
        { label: "Activos", value: "activo" },
        { label: "Inactivos", value: "inactivo" },
        { label: "Transferidos", value: "transferido" }
      ]
    },
    {
      key: "spiritualLevel",
      label: "Nivel Espiritual",
      value: filters.spiritualLevel || "all",
      onChange: (value) => setFilters(prev => ({ ...prev, spiritualLevel: value })),
      options: [
        { label: "Todos los niveles", value: "all" },
        { label: "Nuevo Creyente", value: "new_believer" },
        { label: "Creciendo", value: "growing" },
        { label: "Maduro", value: "mature" },
        { label: "Líder", value: "leader" }
      ]
    },
    {
      key: "employee",
      label: "Tipo",
      value: filters.employee || "all",
      onChange: (value) => setFilters(prev => ({ ...prev, employee: value })),
      options: [
        { label: "Todos", value: "all" },
        { label: "Empleados", value: "employee" },
        { label: "Solo Miembros", value: "member" }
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
        columns={columns}
        data={filteredMembers}
        searchKey="firstName"
        searchPlaceholder="Buscar miembros..."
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
              Nuevo Miembro
            </Button>
          </div>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron miembros."
      />
    </div>
  )
}
