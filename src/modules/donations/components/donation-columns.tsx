import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/utils";
import { DonationResource } from "@/modules/donations/types/donations";
import UserAvatar from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import type { TFunction } from "@/context/i18n-context";

const TYPE_KEYS: Record<string, string> = {
  anonymous: "donations.types.anonymous",
  identified: "donations.types.identified",
  member: "donations.types.member",
};

export const getDonationColumns = (
  t: TFunction,
  locale?: string,
): ColumnDef<DonationResource>[] => {
  const dateLocale = locale === "en" ? "en-US" : "es-ES";

  return [
    {
      accessorKey: "attributes.date",
      header: t("donations.table.columns.date"),
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {new Date(row.original.attributes.date).toLocaleDateString(
            dateLocale,
            {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            },
          )}
        </span>
      ),
    },
    {
      accessorKey: "attributes.donor",
      header: t("donations.table.columns.donor"),
      cell: ({ row }) => {
        const { donor, member } = row.original.attributes;
        const inline = member?.data;
        if (inline) {
          const fullName = `${inline.first_name} ${inline.last_name}`.trim();
          return (
            <div className="flex gap-2 items-center">
              <UserAvatar name={fullName} />
              <div>
                <div className="font-medium">{fullName}</div>
                <div className="text-xs text-muted-foreground">
                  {inline.email}
                </div>
              </div>
            </div>
          );
        }
        return (
          <span className="text-sm font-medium">
            {donor || t("donations.types.anonymous")}
          </span>
        );
      },
    },
    {
      accessorKey: "attributes.amount",
      header: t("donations.table.columns.amount"),
      cell: ({ row }) => (
        <span className="font-medium text-green-700 dark:text-green-400">
          +{formatPrice(Number(row.original.attributes.amount))}
        </span>
      ),
    },
    {
      accessorKey: "attributes.type",
      header: t("donations.table.columns.type"),
      cell: ({ row }) => {
        const type = row.original.attributes.type;
        return (
          <Badge variant="outline">
            {t(TYPE_KEYS[type] ?? type)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "metadata",
      header: t("donations.table.columns.metadata"),
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="text-xs text-muted-foreground">
            <div>
              {t("donations.table.created")}:{" "}
              {new Date(created_at).toLocaleDateString(dateLocale)}
            </div>
            <div>
              {t("donations.table.updated")}:{" "}
              {new Date(updated_at).toLocaleDateString(dateLocale)}
            </div>
          </div>
        );
      },
    },
  ];
};
