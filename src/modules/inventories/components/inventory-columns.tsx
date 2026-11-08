import { ColumnDef } from "@tanstack/react-table";
import { MapPin } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { InventoryResource } from "../types";
import { formatInventoryDate, getIntlLocale } from "../utils/format";
import { InventoryResponsiblesBadges } from "./inventory-responsibles-badges";
import { getConditionBadge } from "./inventory-condition-badge";

export { getConditionBadge };

export const getColumns = (
  t: (key: string, values?: Record<string, string | number>) => string,
  locale: string = "es",
): ColumnDef<InventoryResource>[] => {
  const intlLocale = getIntlLocale(locale);

  return [
    {
      accessorFn: (row) => row.attributes.code,
      id: "code",
      header: t("inventories.fields.code"),
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-muted-foreground bg-muted/60 px-2 py-1 rounded">
          {row.original.attributes.code}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.attributes.name,
      id: "name",
      header: t("inventories.fields.name"),
      cell: ({ row }) => (
        <div className="flex flex-col max-w-[280px]">
          <span className="font-medium text-foreground truncate">{row.original.attributes.name}</span>
          {row.original.attributes.description && (
            <span className="text-xs text-muted-foreground line-clamp-1">{row.original.attributes.description}</span>
          )}
        </div>
      ),
    },
    {
      accessorFn: (row) => row.attributes.condition,
      id: "condition",
      header: t("inventories.fields.condition"),
      cell: ({ row }) => getConditionBadge(row.original.attributes.condition, t),
    },
    {
      accessorFn: (row) => row.attributes.location,
      id: "location",
      header: t("inventories.fields.location"),
      cell: ({ row }) => (
        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin className="mr-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
          <span className="truncate max-w-[180px]">{row.original.attributes.location}</span>
        </div>
      ),
    },
    {
      id: "responsible",
      header: t("inventories.fields.responsible"),
      cell: ({ row }) => (
        <InventoryResponsiblesBadges
          responsibles={row.original.attributes.responsibles}
          maxVisible={2}
          emptyLabel={t("inventories.detail.unassigned")}
          moreLabel={(count) => t("forms.member_multi_select.more_items", { count })}
        />
      ),
    },
    {
      accessorFn: (row) => row.attributes.quantity,
      id: "quantity",
      header: t("inventories.fields.quantity"),
      cell: ({ row }) => <span className="font-semibold tabular-nums">{row.original.attributes.quantity}</span>,
    },
    {
      accessorFn: (row) => row.attributes.acquisition_value,
      id: "acquisition_value",
      header: t("inventories.fields.acquisition_value"),
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums">
          {formatPrice(parseFloat(row.original.attributes.acquisition_value) || 0, intlLocale)}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.attributes.acquisition_date,
      id: "acquisition_date",
      header: t("inventories.fields.acquisition_date"),
      cell: ({ row }) => {
        const d = row.original.attributes.acquisition_date;
        return d ? <span className="text-sm tabular-nums">{formatInventoryDate(d, locale)}</span> : <span className="text-sm">-</span>;
      },
    },
  ];
};
