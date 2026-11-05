'use client'

import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { DAYS_OF_WEEK, handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { buildServiceSchema, ServiceFormData } from "@/modules/services/validations";
import { Filters, ServiceResource } from "@/modules/services/types";
import { useServices } from "../hooks/useServicesQueries";
import { useServicesMutations } from "../hooks/useServicesMutations";
import { getServiceColumns } from "./service-columns";
import { ServiceFormDialog } from "./service-form-dialog";
import { useTranslation } from "@/context/i18n-context";

const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export default function ServicesContent() {
  const { t, locale } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selected, setSelected] = useState<ServiceResource | null>(null)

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
    page: data?.meta?.current_page || 1,
    pageSize: data?.meta?.per_page || 10,
    total: data?.meta?.total || 0,
  }), [data])

  const { create, update, destroy, isLoading: isMutationLoading } = useServicesMutations()
  const columns = useMemo(() => getServiceColumns(t), [t])

  const filters: DataTableFilter[] = [
    {
      key: 'day',
      label: t('services.table.day'),
      onChange: (value) => {
        handleGenericFilterChange('day', value === 'all' ? undefined : Number(value), setFiltersData)
      },
      value: filtersData.day?.toString() ?? 'all',
      options: [
        { label: t('common.all'), value: 'all' },
        ...DAYS_OF_WEEK.map((day) => ({
          label: t(`common.days.${DAY_KEYS[day.value - 1] ?? 'monday'}`),
          value: day.value.toString(),
        })),
      ],
    }
  ]

  const form = useForm<ServiceFormData>({
    resolver: zodResolver(buildServiceSchema(locale === "en" ? "en" : "es")),
  })

  const onSubmit = async (formData: ServiceFormData) => {
    if (!selected) {
      await create.mutateAsync(formData)
    } else {
      await update.mutateAsync({ id: selected.id, ...formData })
    }
    setIsDialogOpen(false)
    form.reset()
    setSelected(null)
  }

  const handleEdit = (service: ServiceResource) => {
    setSelected(service)
    setIsDialogOpen(true)
    form.reset({
      name: service.attributes.name,
      description: service.attributes.description ?? "",
      day: service.attributes.day,
      start_time: service.attributes.start_time,
      end_time: service.attributes.end_time,
      expected_attendees: service.attributes.expected_attendees ?? 0,
    })
  }

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id)
  }

  const handleReset = () => {
    setSelected(null)
    form.reset({})
  }

  return (
    <DataTable
      columns={columns}
      data={services}
      searchKey="attributes.name"
      searchPlaceholder={t('services.table.search_placeholder')}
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
        handleGenericFilterChange('church_id', churchId, setFiltersData)
      }}
      toolbar={
        <PermissionGuard permissions={["create_services"]}>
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
      emptyMessage={t('services.table.empty')}
      showConfirmOnDelete={true}
      timestamps
    />
  )
}
