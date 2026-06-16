import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/utils";
import { ExpenseResource } from "@/modules/expenses/types/expenses";
import { Badge } from "@/components/ui/badge";
import { Mail, MapPin } from "lucide-react";
import CellChurch from "@/components/cell-chruch";

export const expenseColumns: ColumnDef<ExpenseResource>[] = [
  {
    accessorKey: "attributes.name",
    header: "Nombre del Gasto",
    cell: ({ row }) => <span>{row.original.attributes.name}</span>,
  },
  {
    accessorKey: "attributes.category",
    header: "Categoría",
    cell: ({ row }) => {
      const { category } = row.original.attributes;
      return (
        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: category?.data?.color || "#ccc" }}
          />
          <span className="text-sm text-gray-500">
            {category?.data?.name ?? "Sin categoría"}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.church",
    header: "Iglesia",
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return (
        <CellChurch
          id={row.original.attributes.church_id}
          name={attrs.church.data.name}
          address={attrs.church.data.address}
          email={attrs.church.data.email}
        />
      )
    },
  },
  {
    accessorKey: "attributes.date",
    header: "Fecha",
    cell: ({ row }) => (
      <span className="text-sm text-gray-500">
        {new Date(row.original.attributes.date).toLocaleDateString("es-ES", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })}
      </span>
    ),
  },
  {
    accessorKey: "attributes.amount",
    header: "Monto",
    cell: ({ row }) => (
      <span className="font-medium text-red-600">
        -{formatPrice(Number(row.original.attributes.amount))}
      </span>
    ),
  },
  {
    accessorKey: "metadata",
    header: "Metadatos",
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
