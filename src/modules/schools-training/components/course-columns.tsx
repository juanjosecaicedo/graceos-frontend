import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseResource } from "@/modules/schools-training/types";

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'outline'> = {
  active: 'default',
  inactive: 'secondary',
}

export const getCourseColumns = (t: (key: string, params?: Record<string, string | number>) => string): ColumnDef<CourseResource>[] => [
  {
    accessorKey: 'attributes.name',
    header: t('schools.table.name'),
    cell: ({ row }) => row.original.attributes.name,
  },
  {
    accessorKey: 'attributes.description',
    header: t('schools.table.description'),
    cell: ({ row }) => (
      <p className="text-sm text-gray-500 max-w-xs truncate">
        {row.original.attributes.description ?? '—'}
      </p>
    ),
  },
  {
    accessorKey: 'attributes.level',
    header: t('schools.table.level'),
    cell: ({ row }) => (
      <Badge variant="outline">
        {row.original.attributes.level === 'basic'
          ? t('schools.levels.basic')
          : t('schools.levels.intermediate')}
      </Badge>
    ),
  },
  {
    accessorKey: 'attributes.status',
    header: t('schools.table.status'),
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANTS[row.original.attributes.status] ?? 'outline'}>
        {row.original.attributes.status === 'active' ? t('schools.status.active') : t('schools.status.inactive')}
      </Badge>
    ),
  },
  {
    id: 'metadata',
    header: t('schools.table.metadata'),
    cell: ({ row }) => {
      const { created_at, updated_at } = row.original.attributes;
      return (
        <div className="text-xs text-gray-500">
          <div>{t('schools.table.created_at')}: {created_at}</div>
          <div>{t('schools.table.updated_at')}: {updated_at}</div>
        </div>
      );
    },
  },
];

export const courseColumns = getCourseColumns((key) => key);
