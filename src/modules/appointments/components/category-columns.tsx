'use client'

import { ColumnDef } from '@tanstack/react-table'
import { AppointmentCategoryResource } from '@/modules/appointments/types'
import { Badge } from '@/components/ui/badge'
import { ColorDot } from '@/components/ui/color-dot'

type TFn = (key: string) => string

export function createCategoryColumns(t: TFn): ColumnDef<AppointmentCategoryResource>[] {
  return [
    {
      accessorKey: 'attributes.name',
      header: t('appointments.category_columns.name'),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ColorDot color={row.original.attributes.color} />
          <span className="font-medium">{row.original.attributes.name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'attributes.description',
      header: t('appointments.category_columns.description'),
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.attributes.description ?? '—'}
        </span>
      ),
    },
    {
      accessorKey: 'attributes.is_active',
      header: t('appointments.category_columns.status'),
      cell: ({ row }) =>
        row.original.attributes.is_active ? (
          <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
            {t('appointments.category_columns.active')}
          </Badge>
        ) : (
          <Badge variant="outline" className="bg-gray-100 text-gray-600 border-gray-200">
            {t('appointments.category_columns.inactive')}
          </Badge>
        ),
    },
  ]
}
