'use client'

import { useMemo } from 'react'
import { useTranslation } from '@/context/i18n-context'
import { DataTable, DataTableFilter } from '@/components/data-table'
import { useTableUrlState } from '@/hooks/use-table-url-state'
import { useChurchResponsibles } from '@/modules/churches/hooks/useChurchesQueries'
import { getChurchResponsiblesColumns } from '@/modules/churches/components/church-responsibles-columns'

const CHURCH_RESPONSIBLES_SCHEMA = {
  status: { type: 'string', defaultValue: 'all', allowedValues: ['all', 'active', 'inactive', 'development', 'closed'] },
  type: { type: 'string', defaultValue: 'all', allowedValues: ['all', 'church', 'child_church', 'cell', 'preaching_point', 'mission_field'] },
} as const

export default function ChurchResponsiblesContent() {
  const { t } = useTranslation()
  const urlState = useTableUrlState({ schema: CHURCH_RESPONSIBLES_SCHEMA, defaultPage: 1, defaultPageSize: 10 })

  const { data, isLoading, refetch } = useChurchResponsibles({
    page: urlState.page,
    perPage: urlState.perPage,
    type: urlState.filters.type !== 'all' ? urlState.filters.type : undefined,
    status: urlState.filters.status !== 'all' ? urlState.filters.status : undefined,
    search: urlState.search,
  })

  const items = useMemo(() => data?.data ?? [], [data])
  const total = data?.meta?.total ?? 0
  const columns = useMemo(() => getChurchResponsiblesColumns(t), [t])

  const filters: DataTableFilter[] = [
    {
      key: 'status',
      label: t('churches.responsibles.filters.status'),
      value: urlState.filters.status,
      onChange: (value: string) => urlState.setFilter('status', value),
      options: [
        { label: t('churches.responsibles.filters.status_all'), value: 'all' },
        { label: t('churches.responsibles.statuses.active'), value: 'active' },
        { label: t('churches.responsibles.statuses.inactive'), value: 'inactive' },
        { label: t('churches.responsibles.statuses.development'), value: 'development' },
        { label: t('churches.statuses.closed'), value: 'closed' },
      ],
    },
    {
      key: 'type',
      label: t('churches.responsibles.filters.type'),
      value: urlState.filters.type,
      onChange: (value: string) => urlState.setFilter('type', value),
      options: [
        { label: t('churches.responsibles.filters.type_all'), value: 'all' },
        { label: t('churches.responsibles.types.church'), value: 'church' },
        { label: t('churches.responsibles.types.child_church'), value: 'child_church' },
        { label: t('churches.responsibles.types.cell'), value: 'cell' },
        { label: t('churches.types.preaching_point'), value: 'preaching_point' },
        { label: t('churches.types.mission_field'), value: 'mission_field' },
      ],
    },
  ]

  return (
    <DataTable
      columns={columns}
      data={items}
      filters={filters}
      loading={isLoading}
      onRefresh={refetch}
      enableSelection={false}
      enableSorting={true}
      searchPlaceholder={t('churches.responsibles.table.search_placeholder')}
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      onResetFilters={urlState.resetFilters}
      pagination={{
        page: urlState.page,
        pageSize: urlState.perPage,
        total,
        onPageChange: urlState.setPage,
        onPageSizeChange: urlState.setPageSize,
      }}
    />
  )
}
