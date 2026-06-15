import type { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatPrice } from "@/lib/utils";
import { IncomeResource } from "@/modules/incomes/types/incomes";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import CellChurch from "@/components/cell-chruch";

export const incomeColumns: ColumnDef<IncomeResource>[] = [
  {
    accessorKey: "attributes.name",
    header: "Nombre del Ingreso",
  },
  {
    accessorKey: "attributes.category",
    header: "Categoría",
    cell: ({ row }) => {
      const category = row.original.attributes.category?.data;
      return (
        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: category?.attributes?.color || "#ccc" }}
          />
          <span className="text-sm text-gray-500">
            {category?.attributes?.name ?? "Sin categoría"}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.church",
    header: "Iglesia",
    cell: ({ row }) => {
      const { church } = row.original.attributes
      return (
        <CellChurch
          id={row.original.attributes.church_id}
          name={church.data.name}
          address={church.data.address}
          email={church.data.email}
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
    accessorKey: "attributes.donor",
    header: "Donante",
    cell: ({ row }) => {
      const { donor, memeber } = row.original.attributes;
      const member = memeber?.data;
      if (member) {
        const initials = `${member.first_name[0] ?? ""}${member.last_name[0] ?? ""}`;
        return (
          <div className="flex gap-2">
            <Avatar>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">
                {member.first_name} {member.last_name}
              </div>
              <div className="text-xs text-gray-500">{member.email}</div>
            </div>
          </div>
        );
      }
      return <span className="text-sm font-medium">{donor ?? "—"}</span>;
    },
  },
  {
    accessorKey: "attributes.amount",
    header: "Monto",
    cell: ({ row }) => (
      <span className="font-medium text-green-600">
        +{formatPrice(row.original.attributes.amount)}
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
          <div>Creado: {new Date(created_at).toLocaleDateString("es-ES")}</div>
          <div>
            Actualizado:{" "}
            {formatDistanceToNow(new Date(updated_at), {
              locale: es,
              addSuffix: true,
            })}
          </div>
        </div>
      );
    },
  },
];
