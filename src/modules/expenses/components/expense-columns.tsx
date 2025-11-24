import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/utils";
import { Expense } from "@/modules/expenses/types/expenses";
import { Badge } from "@/components/ui/badge";

export const expenseColumns: ColumnDef<Expense>[] = [
  {
    accessorKey: 'name',
    header: 'Nombre del Gasto',
  },
  {
    accessorKey: 'category',
    header: 'Categoría',
    cell: ({ row }) => {
      const { category } = row.original
      return (
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{
            backgroundColor: category?.color || '#ccc'
          }}></span>
          <span className="text-sm text-gray-500">
            {category ? category.name : 'Sin categoría'}
          </span>
        </div>
      )
    }
  },
  {
    accessorKey: 'date',
    header: 'Fecha',
    cell: ({ row }) => {
      return (
        <span className="text-sm text-gray-500">
          {new Date(row.getValue('date')).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          })}
        </span>
      )
    }
  },
  {
    accessorKey: 'amount',
    header: 'Monto',
    cell: ({ row }) => {
      const { amount } = row.original
      return (
        <span className="font-medium text-red-600">
          -{formatPrice(amount)}
        </span>
      )
    }
  },
  {
    accessorKey: 'church',
    header: 'Iglesia',
    cell: ({ row }) => {
      const { church } = row.original
      return (
        <Badge variant="outline" >
          {church?.name}
        </Badge>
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
