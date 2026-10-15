import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseEnrollmentResource } from "@/modules/schools-training/types";

export const enrollmentColumns: ColumnDef<CourseEnrollmentResource>[] = [
  {
    accessorKey: 'attributes.member_id',
    header: 'ID Miembro',
    cell: ({ row }) => row.original.attributes.member_id,
  },
  {
    accessorKey: 'attributes.course_id',
    header: 'ID Curso',
    cell: ({ row }) => row.original.attributes.course_id,
  },
  {
    accessorKey: 'attributes.enrolled_at',
    header: 'Fecha Inscripción',
    cell: ({ row }) => (
      <span className="text-sm">{row.original.attributes.enrolled_at}</span>
    ),
  },
  {
    accessorKey: 'attributes.status',
    header: 'Estado',
    cell: ({ row }) => (
      <Badge variant={row.original.attributes.status === 'complete' ? 'default' : 'secondary'}>
        {row.original.attributes.status === 'complete' ? 'Completado' : 'Activo'}
      </Badge>
    ),
  },
  {
    accessorKey: 'attributes.progress',
    header: 'Progreso',
    cell: ({ row }) => (
      <span className="text-sm">{row.original.attributes.progress}%</span>
    ),
  },
  {
    accessorKey: 'attributes.completed_at',
    header: 'Fecha Completado',
    cell: ({ row }) => (
      <span className="text-sm text-gray-500">
        {row.original.attributes.completed_at ?? '—'}
      </span>
    ),
  },
  {
    id: 'metadata',
    header: 'Metadatos',
    cell: ({ row }) => {
      const { created_at, updated_at } = row.original.attributes;
      return (
        <div className="text-xs text-gray-500">
          <div>Creado: {created_at}</div>
          <div>Actualizado: {updated_at}</div>
        </div>
      );
    },
  },
];
