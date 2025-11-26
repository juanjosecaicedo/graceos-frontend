'use client'

import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { DAYS_OF_WEEK, handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { serviceSchema, ServiceFormData } from "@/modules/services/validations";
import { Filters, Service } from "@/modules/services/types";
import { useServices } from "../hooks/useServicesQueries";
import { useServicesMutations } from "../hooks/useServicesMutations";
import { serviceColumns } from "./service-columns";
import { ServiceFormDialog } from "./service-form-dialog";


export default function ServicesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selected, setSelected] = useState<Service | null>(null)
  const [dayFilter, setDayFilter] = useState<string>('all')

  const { hasPermission } = usePermissions()
  const canEdit = hasPermission('edit_services')
  const canDelete = hasPermission('delete_services')

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { data, isLoading, refetch } = useServices(filtersData)
  const services = useMemo(() => data?.data || [], [data])
  const pagination = useMemo(() => ({
    page: data?.page || 1,
    pageSize: data?.perPage || 10,
    total: data?.total || 0,
  }), [data])

  const { create, update, destroy, isLoading: isMutationLoading } = useServicesMutations()

  const filters: DataTableFilter[] = [
    {
      key: 'day',
      label: 'Día',
      onChange: (value) => {
        handleGenericFilterChange('day', value === 'all' ? undefined : Number(value), setFiltersData)
      },
      value: dayFilter,
      options: [
        { label: 'Todos', value: 'all' },
        ...DAYS_OF_WEEK.map(day => ({ label: day.label, value: day.value.toString() })),
      ],
    }
  ]

  const form = useForm({
    resolver: zodResolver(serviceSchema),
  })

  const onSubmit = async (data: ServiceFormData) => {
    console.log(data)
    if (!selected) {
      create.mutateAsync(data)
    } else {
      update.mutateAsync({ id: selected.id, ...data })
    }
    setIsDialogOpen(false)
    form.reset()
    setSelected(null)
  }

  const handleEdit = (service: Service) => {
    setSelected(service)
    setIsDialogOpen(true)
    form.reset({
      name: service.name,
      description: service.description || "",
      day: service.day,
      churchId: service.churchId,
      time: service.time,
      expectedAttendees: service.expectedAttendees || 0
    })
  }

  const handleDelete = async (id: string | number) => {
    destroy.mutateAsync(id)
  }

  const handleReset = () => {
    setSelected(null)
    form.reset({})
  }

  return (
    <DataTable
      columns={serviceColumns}
      data={services}
      searchKey="name"
      searchPlaceholder="Buscar por nombre del gasto..."
      filters={filters}
      loading={isLoading || isMutationLoading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={refetch}
      pagination={{
        ...pagination,
        onPageChange: (page) => {
          handleGenericFilterChange('page', page, setFiltersData)
        },
        onPageSizeChange: (pageSize) => {
          handleGenericFilterChange('perPage', pageSize, setFiltersData)
        }
      }}
      onChangeChurch={(churchId) => {
        handleGenericFilterChange('churchId', churchId, setFiltersData)
      }}
      toolbar={
        <PermissionGuard permissions={["create_expenses"]}>
          <ServiceFormDialog
            isOpen={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            form={form}
            onSubmit={onSubmit}
            selected={selected}
            onReset={handleReset}
          />
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage="No se encontraron servicios."
      showConfirmOnDelete={true}
    />
  )
}