'use client'

import { useMemo, useState } from "react"
import { DataTable, DataTableFilter } from "@/components/data-table"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { handleGenericFilterChange } from "@/lib/utils"
import { Filters, AttendanceResource, BulkCreateData, UpdateData } from "@/modules/attendances/types"
import { useAttendances } from "../hooks/useAttendancesQueries"
import { useAttendancesMutations } from "../hooks/useAttendancesMutations"
import { attendanceColumns } from "./attendance-columns"
import { AttendanceFormDialog } from "./attendance-form-dialog"
import { useMembers } from "@/modules/members/hooks/useMembersQueries"
import { useServices } from "@/modules/services/hooks/useServicesQueries"
import { useEvents } from "@/modules/events/hooks/useEvents"

export default function AttendancesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selected, setSelected] = useState<AttendanceResource | null>(null)

  const { hasPermission } = usePermissions()
  const canEdit = hasPermission('edit_attendance')
  const canDelete = hasPermission('delete_attendance')

  const [filtersData, setFiltersData] = useState<Filters>({
    page: 1,
    perPage: 10,
  })

  const { data, isLoading, refetch } = useAttendances(filtersData)
  const attendances = useMemo(() => data?.data ?? [], [data])
  const pagination = useMemo(() => ({
    page: data?.meta?.current_page ?? 1,
    pageSize: data?.meta?.per_page ?? 10,
    total: data?.meta?.total ?? 0,
  }), [data])

  const { create: _create, bulkCreate, update, destroy, isLoading: isMutationLoading } = useAttendancesMutations()

  const { data: membersData } = useMembers({ perPage: 100 }, { staleTime: 5 * 60 * 1000 })
  const members = useMemo(() => membersData?.data ?? [], [membersData])

  const { data: servicesData } = useServices({ perPage: 100 }, { staleTime: 5 * 60 * 1000 })
  const services = useMemo(() => servicesData?.data ?? [], [servicesData])

  const { data: eventsData } = useEvents({ per_page: 100 }, { staleTime: 5 * 60 * 1000 })
  const events = useMemo(() => eventsData?.data ?? [], [eventsData])

  const filters: DataTableFilter[] = [
    {
      key: 'service_id',
      label: 'Servicio',
      onChange: (value) => {
        handleGenericFilterChange('service_id', value === 'all' ? undefined : Number(value), setFiltersData)
      },
      value: filtersData.service_id?.toString() ?? 'all',
      options: [
        { label: 'Todos', value: 'all' },
        ...services.map((s) => ({ label: s.attributes.name, value: s.id.toString() })),
      ],
    },
  ]

  const handleBulkSubmit = async (data: BulkCreateData) => {
    await bulkCreate.mutateAsync(data)
    setIsDialogOpen(false)
    setSelected(null)
  }

  const handleUpdateSubmit = async (data: UpdateData) => {
    await update.mutateAsync(data)
    setIsDialogOpen(false)
    setSelected(null)
  }

  const handleEdit = (attendance: AttendanceResource) => {
    setSelected(attendance)
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id)
  }

  const handleReset = () => {
    setSelected(null)
  }

  return (
    <DataTable
      columns={attendanceColumns}
      data={attendances}
      searchKey="attributes.member"
      searchPlaceholder="Buscar por miembro..."
      filters={filters}
      loading={isLoading || isMutationLoading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={refetch}
      pagination={{
        ...pagination,
        onPageChange: (page) => handleGenericFilterChange('page', page, setFiltersData),
        onPageSizeChange: (pageSize) => handleGenericFilterChange('perPage', pageSize, setFiltersData),
      }}
      onChangeChurch={(churchId) => {
        handleGenericFilterChange('church_id', churchId, setFiltersData)
      }}
      toolbar={
        <PermissionGuard permissions={["create_attendance"]}>
          <AttendanceFormDialog
            isOpen={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            onBulkSubmit={handleBulkSubmit}
            onUpdateSubmit={handleUpdateSubmit}
            selected={selected}
            onReset={handleReset}
            members={members}
            services={services}
            events={events}
            isSubmitting={isMutationLoading}
          />
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage="No se encontraron registros de asistencia."
      showConfirmOnDelete={true}
    />
  )
}
