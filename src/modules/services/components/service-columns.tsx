import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DAYS_OF_WEEK } from "@/lib/utils";
import { Service } from "@/modules/services/types";

export const serviceColumns: ColumnDef<Service>[] = [
  {
    accessorKey: 'name',
    header: 'Nombre del Servicio',
  },
  {
    accessorKey: 'description',
    header: 'Descripción',
    cell: ({ row }) => {
      return (
        <p className="text-sm text-gray-500">
          {row.original.description}
        </p>
      )
    }
  },
  {
    accessorKey: 'day',
    header: 'Día',
    cell: ({ row }) => {
      return (
        <Badge variant="outline">
          {DAYS_OF_WEEK.find(day => day.value === row.original.day)?.label}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'time',
    header: 'Hora',
    cell: ({ row }) => {
      return (
        <span className="text-sm text-gray-500">
          {row.original.time}
        </span>
      )
    }
  },
  {
    accessorKey: "church",
    header: "Iglesia",
    cell: ({ row }) => {
      const { church } = row.original
      return (
        <div className="flex gap-2 items-center">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: church?.color }} />
          <span>{church?.name}</span>
        </div>
      )
    }
  },
  {
    accessorKey: 'metadata',
    header: 'Metadatos',
    cell: ({ row }) => {
      const { createdAt, updatedAt } = row.original
      return (
        <div className="text-xs text-gray-500">
          <div>Creado: {new Date(createdAt).toLocaleDateString('es-ES')}</div>
          <div>Actualizado: {new Date(updatedAt).toLocaleDateString('es-ES')}</div>
        </div>
      )
    }
  }
];
