'use client'

import { useMemo, useState } from 'react'
import { DataTable } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { PermissionGuard, usePermissions } from '@/components/auth/permission-guard'
import { useTableUrlState } from '@/hooks/use-table-url-state'
import { AppointmentCategoryResource, CreateCategoryData } from '@/modules/appointments/types'
import { useAppointmentCategories } from '../hooks/useAppointmentsQueries'
import { useAppointmentCategoriesMutations } from '../hooks/useAppointmentsMutations'
import { createCategoryColumns } from './category-columns'
import { CategoryFormDialog } from './category-form-dialog'
import { useTranslation } from '@/context/i18n-context'

const CATEGORIES_TABLE_SCHEMA = {} as const

export default function CategoriesContent() {
  const { t } = useTranslation()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission('edit_appointment_categories')
  const canDelete = hasPermission('delete_appointment_categories')

  const columns = useMemo(() => createCategoryColumns(t), [t])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selected, setSelected] = useState<AppointmentCategoryResource | null>(null)

  const urlState = useTableUrlState({ schema: CATEGORIES_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 50, allowedPageSizes: [10, 25, 50] })

  const { data, isLoading, refetch } = useAppointmentCategories({
    search: urlState.search || undefined, page: urlState.page, perPage: urlState.perPage,
  })
  const categories = useMemo(() => data?.data ?? [], [data])

  const { create, update, destroy, isLoading: isMutating } = useAppointmentCategoriesMutations()

  const handleEdit = (category: AppointmentCategoryResource) => {
    setSelected(category)
    setIsDialogOpen(true)
  }

  const handleSubmit = async (formData: CreateCategoryData) => {
    if (selected) {
      await update.mutateAsync({ id: selected.id, ...formData })
    } else {
      await create.mutateAsync(formData)
    }
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={categories}
        searchKey="attributes.name"
        searchPlaceholder={t('appointments.categories.search_placeholder')}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        loading={isLoading || isMutating}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? (id) => destroy.mutateAsync(id) : undefined}
        onRefresh={refetch}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        toolbar={
          <PermissionGuard permissions={['create_appointment_categories']}>
            <Button size="sm" onClick={() => { setSelected(null); setIsDialogOpen(true) }}>
              <Plus className="h-4 w-4 mr-1" />
              {t('appointments.categories.new_button')}
            </Button>
          </PermissionGuard>
        }
        showConfirmOnDelete
        deleteConfirmTitle={t('appointments.categories.delete_title')}
        deleteConfirmDescription={t('appointments.categories.delete_description')}
        emptyMessage={t('appointments.categories.empty')}
        enableSorting={false}
      />
      <CategoryFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        selected={selected}
        onSubmit={handleSubmit}
        onReset={() => setSelected(null)}
        isPending={create.isPending || update.isPending}
      />
    </>
  )
}
