import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/utils";
import { ExpenseResource } from "@/modules/expenses/types/expenses";
import { Badge } from "@/components/ui/badge";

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
    accessorKey: "attributes.church",
    header: "Iglesia",
    cell: ({ row }) => {
      const { church } = row.original.attributes;
      return <Badge variant="outline">{church?.data?.name ?? ""}</Badge>;
    },
  },
  {
    accessorKey: "metadata",
    header: "Metadatos",
    cell: ({ row }) => {
      const { created_at, updated_at } = row.original.attributes;
      return (
        <div className="text-xs text-gray-500">
          <div>Creado: {new Date(created_at).toLocaleDateString("es-ES")}</div>
          <div>Actualizado: {new Date(updated_at).toLocaleDateString("es-ES")}</div>
        </div>
      );
    },
  },
];
