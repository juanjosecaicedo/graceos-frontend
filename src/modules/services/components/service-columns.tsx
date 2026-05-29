import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DAYS_OF_WEEK } from "@/lib/utils";
import { ServiceResource } from "@/modules/services/types";

export const serviceColumns: ColumnDef<ServiceResource>[] = [
  {
    accessorKey: 'attributes.name',
    header: 'Nombre del Servicio',
    cell: ({ row }) => row.original.attributes.name,
  },
  {
    accessorKey: 'attributes.description',
    header: 'Descripción',
    cell: ({ row }) => (
      <p className="text-sm text-gray-500">
        {row.original.attributes.description ?? '—'}
      </p>
    )
  },
  {
    accessorKey: 'attributes.day',
    header: 'Día',
    cell: ({ row }) => (
      <Badge variant="outline">
        {DAYS_OF_WEEK.find(day => day.value === row.original.attributes.day)?.label}
      </Badge>
    )
  },
  {
    accessorKey: 'attributes.start_time',
    header: 'Hora Inicio',
    cell: ({ row }) => (
      <span className="text-sm text-gray-500">
        {row.original.attributes.start_time}
      </span>
    )
  },
  {
    accessorKey: 'attributes.end_time',
    header: 'Hora Fin',
    cell: ({ row }) => (
      <span className="text-sm text-gray-500">
        {row.original.attributes.end_time}
      </span>
    )
  },
  {
    id: 'metadata',
    header: 'Metadatos',
    cell: ({ row }) => {
      const { created_at, updated_at } = row.original.attributes
      return (
        <div className="text-xs text-gray-500">
          <div>Creado: {created_at}</div>
          <div>Actualizado: {updated_at}</div>
        </div>
      )
    }
  }
];
