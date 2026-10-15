import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/utils";
import { DonationResource } from "@/modules/donations/types/donations";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const TYPE_LABELS: Record<string, string> = {
  anonymous: "Anónimo",
  identified: "Identificado",
  member: "Miembro",
};

export const donationColumns: ColumnDef<DonationResource>[] = [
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
      const { donor, member } = row.original.attributes;
      const inline = member?.data;
      if (inline) {
        const fullName = `${inline.first_name} ${inline.last_name}`;
        return (
          <div className="flex gap-2 items-center">
            <Avatar>
              <AvatarFallback>
                {inline.first_name[0]}
                {inline.last_name[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{fullName}</div>
              <div className="text-xs text-gray-500">{inline.email}</div>
            </div>
          </div>
        );
      }
      return <span className="text-sm font-medium">{donor || "Anónimo"}</span>;
    },
  },
  {
    accessorKey: "attributes.amount",
    header: "Monto",
    cell: ({ row }) => (
      <span className="font-medium text-green-600">
        +{formatPrice(Number(row.original.attributes.amount))}
      </span>
    ),
  },
  {
    accessorKey: "attributes.type",
    header: "Tipo",
    cell: ({ row }) => (
      <Badge variant="outline">
        {TYPE_LABELS[row.original.attributes.type] ?? row.original.attributes.type}
      </Badge>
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
          <div>Actualizado: {new Date(updated_at).toLocaleDateString("es-ES")}</div>
        </div>
      );
    },
  },
];
