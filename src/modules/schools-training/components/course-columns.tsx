import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CourseResource } from "@/modules/schools-training/types";

const LEVEL_LABELS: Record<string, string> = {
  basic: 'Básico',
  intermediate: 'Intermedio',
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'outline'> = {
  active: 'default',
  inactive: 'secondary',
}

export const courseColumns: ColumnDef<CourseResource>[] = [
  {
    accessorKey: 'attributes.name',
    header: 'Nombre del Curso',
    cell: ({ row }) => row.original.attributes.name,
  },
  {
    accessorKey: 'attributes.description',
    header: 'Descripción',
    cell: ({ row }) => (
      <p className="text-sm text-gray-500 max-w-xs truncate">
        {row.original.attributes.description ?? '—'}
      </p>
    ),
  },
  {
    accessorKey: 'attributes.level',
    header: 'Nivel',
    cell: ({ row }) => (
      <Badge variant="outline">
        {LEVEL_LABELS[row.original.attributes.level] ?? row.original.attributes.level}
      </Badge>
    ),
  },
  {
    accessorKey: 'attributes.status',
    header: 'Estado',
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANTS[row.original.attributes.status] ?? 'outline'}>
        {row.original.attributes.status === 'active' ? 'Activo' : 'Inactivo'}
      </Badge>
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
