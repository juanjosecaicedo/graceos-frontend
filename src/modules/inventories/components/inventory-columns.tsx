import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { InventoryCondition, InventoryResource } from "../types";
import { formatInventoryDate, getIntlLocale } from "../utils/format";
import { InventoryResponsiblesBadges } from "./inventory-responsibles-badges";

export const getConditionBadge = (
  condition: InventoryCondition | string,
  t: (key: string) => string,
) => {
  const styles: Record<string, { labelKey: string; className: string }> = {
    new: {
      labelKey: "inventories.conditions.new",
      className:
        "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    },
    good: {
      labelKey: "inventories.conditions.good",
      className:
        "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    },
    used: {
      labelKey: "inventories.conditions.used",
      className:
        "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20",
    },
    repaired: {
      labelKey: "inventories.conditions.repaired",
      className:
        "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    },
    damaged: {
      labelKey: "inventories.conditions.damaged",
      className:
        "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
    },
    out_of_service: {
      labelKey: "inventories.conditions.out_of_service",
      className:
        "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
    },
  };

  const style = styles[condition];
  if (!style) {
    return <Badge variant="outline">{condition}</Badge>;
  }

  return (
    <Badge variant="outline" className={style.className}>
      {t(style.labelKey)}
    </Badge>
  );
};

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
          <span className="font-medium text-foreground truncate">
            {row.original.attributes.name}
          </span>
          {row.original.attributes.description && (
            <span className="text-xs text-muted-foreground line-clamp-1">
              {row.original.attributes.description}
            </span>
          )}
        </div>
      ),
    },
    {
      accessorFn: (row) => row.attributes.condition,
      id: "condition",
      header: t("inventories.fields.condition"),
      cell: ({ row }) =>
        getConditionBadge(row.original.attributes.condition, t),
    },
    {
      accessorFn: (row) => row.attributes.location,
      id: "location",
      header: t("inventories.fields.location"),
      cell: ({ row }) => (
        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin
            className="mr-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/70"
            aria-hidden="true"
          />
          <span className="truncate max-w-[180px]">
            {row.original.attributes.location}
          </span>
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
          moreLabel={(count) =>
            t("forms.member_multi_select.more_items", { count })
          }
        />
      ),
    },
    {
      accessorFn: (row) => row.attributes.quantity,
      id: "quantity",
      header: t("inventories.fields.quantity"),
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums">
          {row.original.attributes.quantity}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.attributes.acquisition_value,
      id: "acquisition_value",
      header: t("inventories.fields.acquisition_value"),
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums">
          {formatPrice(
            parseFloat(row.original.attributes.acquisition_value) || 0,
            intlLocale,
          )}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.attributes.acquisition_date,
      id: "acquisition_date",
      header: t("inventories.fields.acquisition_date"),
      cell: ({ row }) => {
        const date = row.original.attributes.acquisition_date;
        if (!date) return <span className="text-sm">-</span>;
        return (
          <span className="text-sm tabular-nums">
            {formatInventoryDate(date, locale)}
          </span>
        );
      },
    },
    {
      accessorFn: (row) => row.attributes.created_at,
      id: "created_at",
      header: t("inventories.fields.created_at"),
      cell: ({ row }) => {
        const date = row.original.attributes.created_at;
        if (!date) return <span className="text-sm">-</span>;
        return (
          <span className="text-sm tabular-nums">
            {formatInventoryDate(date, locale)}
          </span>
        );
      },
    },
  ];
};
