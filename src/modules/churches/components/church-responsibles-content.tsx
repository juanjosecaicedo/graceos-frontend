'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from '@/context/i18n-context'
import { DataTable, DataTableFilter } from '@/components/data-table'
import { useChurchResponsibles } from '@/modules/churches/hooks/useChurchesQueries'
import { getChurchResponsiblesColumns } from '@/modules/churches/components/church-responsibles-columns'

interface ChurchResponsiblesFiltersState {
  page: number
  perPage: number
  type?: string
  status?: string
  search?: string
}

export default function ChurchResponsiblesContent() {
  const { t } = useTranslation()
  const [filtersData, setFiltersData] = useState<ChurchResponsiblesFiltersState>({
    page: 1,
    perPage: 10,
  })

  const { data, isLoading, refetch } = useChurchResponsibles({
    page: filtersData.page,
    perPage: filtersData.perPage,
    type: filtersData.type && filtersData.type !== 'all' ? filtersData.type : undefined,
    status: filtersData.status && filtersData.status !== 'all' ? filtersData.status : undefined,
    search: filtersData.search,
  })

  const items = useMemo(() => data?.data ?? [], [data])
  const total = data?.meta?.total ?? 0
  const columns = useMemo(() => getChurchResponsiblesColumns(t), [t])

  const filters: DataTableFilter[] = [
    {
      key: 'status',
      label: t('churches.responsibles.filters.status'),
      value: filtersData.status ?? 'all',
      onChange: (value) => setFiltersData(prev => ({ ...prev, status: value, page: 1 })),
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
      value: filtersData.type ?? 'all',
      onChange: (value) => setFiltersData(prev => ({ ...prev, type: value, page: 1 })),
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
      onSearchChange={(value) => setFiltersData(prev => ({ ...prev, search: value, page: 1 }))}
      pagination={{
        page: filtersData.page,
        pageSize: filtersData.perPage,
        total,
        onPageChange: (page) => setFiltersData(prev => ({ ...prev, page })),
        onPageSizeChange: (perPage) => setFiltersData(prev => ({ ...prev, perPage, page: 1 })),
      }}
    />
  )
}
