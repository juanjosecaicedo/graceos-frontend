import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseEnrollmentResource } from "@/modules/schools-training/types";

export const getEnrollmentColumns = (
  t: (key: string, params?: Record<string, string | number>) => string,
): ColumnDef<CourseEnrollmentResource>[] => [
  {
    accessorKey: 'attributes.member_id',
    header: t('schools.enrollments.member_id'),
    cell: ({ row }) => row.original.attributes.member_id,
  },
  {
    accessorKey: 'attributes.course_id',
    header: t('schools.enrollments.course_id'),
    cell: ({ row }) => row.original.attributes.course_id,
  },
  {
    accessorKey: 'attributes.enrolled_at',
    header: t('schools.enrollments.enrolled_at'),
    cell: ({ row }) => (
      <span className="text-sm">{row.original.attributes.enrolled_at}</span>
    ),
  },
  {
    accessorKey: 'attributes.status',
    header: t('schools.enrollments.status'),
    cell: ({ row }) => (
      <Badge variant={row.original.attributes.status === 'complete' ? 'default' : 'secondary'}>
        {row.original.attributes.status === 'complete' ? t('schools.enrollments.status_complete') : t('schools.status.active')}
      </Badge>
    ),
  },
  {
    accessorKey: 'attributes.progress',
    header: t('schools.enrollments.progress'),
    cell: ({ row }) => (
      <span className="text-sm">{row.original.attributes.progress}%</span>
    ),
  },
  {
    accessorKey: 'attributes.completed_at',
    header: t('schools.enrollments.completed_at'),
    cell: ({ row }) => (
      <span className="text-sm text-gray-500">
        {row.original.attributes.completed_at ?? '—'}
      </span>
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

export const enrollmentColumns = getEnrollmentColumns((key) => key);
