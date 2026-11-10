import type { ColumnDef } from "@tanstack/react-table";
import { UsersIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ChurchResource } from "@/modules/churches/types";
import type { TFunction } from "@/context/i18n-context";
import { TYPE_KEYS, STATUS_KEYS, STATUS_VARIANTS } from "./columns/churchColumnConstants";
import { ChurchNameCell } from "./columns/ChurchNameCell";
import { ChurchCountryCell, ChurchLocationCell } from "./columns/ChurchExtraCells";

export const getChurchColumns = (t: TFunction): ColumnDef<ChurchResource>[] => [
  {
    accessorFn: (row) => row.attributes.name,
    id: "name",
    header: t("churches.table.columns.name"),
    cell: ({ row }) => <ChurchNameCell church={row.original} t={t} />,
  },
  {
    accessorFn: (row) => row.attributes.district?.data?.name,
    id: "district",
    header: t("churches.table.columns.district"),
    cell: ({ row }) => <Badge variant="outline">{row.original.attributes.district?.data?.name ?? "-"}</Badge>,
  },
  {
    accessorFn: (row) => row.attributes.type,
    id: "type",
    header: t("churches.table.columns.type"),
    cell: ({ row }) => <Badge variant="outline">{t(TYPE_KEYS[row.original.attributes.type] ?? row.original.attributes.type)}</Badge>,
  },
  {
    accessorFn: (row) => row.attributes.parent?.data?.name,
    id: "parent",
    header: t("churches.table.columns.parent"),
    cell: ({ row }) => <Badge variant="secondary">{row.original.attributes.parent?.data?.name ?? "-"}</Badge>,
  },
  {
    accessorFn: (row) => row.attributes.country,
    id: "country",
    header: t("churches.table.columns.country"),
    cell: ({ row }) => <ChurchCountryCell church={row.original} />,
  },
  {
    accessorFn: (row) => row.attributes.meta_data?.total_members,
    id: "total_members",
    header: t("churches.table.columns.total_members"),
    cell: ({ row }) => (
      <Badge variant="secondary" className="flex items-center gap-1.5">
        <span>{row.original.attributes.meta_data?.total_members ?? "-"}</span>
        <UsersIcon className="h-4 w-4" />
      </Badge>
    ),
  },
  {
    accessorFn: (row) => row.attributes.city,
    id: "location",
    header: t("churches.table.columns.location"),
    cell: ({ row }) => <ChurchLocationCell church={row.original} />,
  },
  {
    accessorFn: (row) => row.attributes.status,
    id: "status",
    header: t("churches.table.columns.status"),
    cell: ({ row }) => {
      const status = row.original.attributes.status;
      return <Badge variant={STATUS_VARIANTS[status] ?? "outline"}>{t(STATUS_KEYS[status] ?? status)}</Badge>;
    },
  },
];
