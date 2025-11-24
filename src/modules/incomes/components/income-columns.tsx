import type { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatPrice } from "@/lib/utils";
import { Income } from "@/modules/incomes/types/incomes";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";

export const incomeColumns: ColumnDef<Income>[] = [
  {
    accessorKey: 'name',
    header: 'Nombre del Ingreso',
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
    accessorKey: 'donor',
    header: 'Donante',
    cell: ({ row }) => {
      const { donor, member } = row.original
      if (member) {
        return (
          <div className="flex gap-2">
            <Avatar>
              <AvatarFallback style={{
                backgroundColor: member.color || "#ccc",
              }}>
                {member.firstName[0]}
                {member.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">
                {member.firstName} {member.lastName}
              </div>
              <div className="text-xs text-gray-500">
                {member.email}
              </div>
            </div>
          </div>
        )
      } else {
        return (
          <span className="text-sm font-medium">{donor}</span>
        )
      }
    }
  },
  {
    accessorKey: 'amount',
    header: 'Monto',
    cell: ({ row }) => {
      const { amount } = row.original
      return (
        <span className="font-medium text-green-600">
          +{formatPrice(amount)}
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
          <div>Actualizado: {formatDistanceToNow(new Date(updatedAt), { locale: es, addSuffix: true })}</div>
        </div>
      )
    }
  }
];
