import type { ColumnDef } from "@tanstack/react-table";
import UserAvatar from "@/components/user-avatar";
import { formatPrice } from "@/lib/utils";
import { IncomeResource } from "@/modules/incomes/types/incomes";
import CellChurch from "@/components/cell-chruch";
import type { TFunction } from "@/context/i18n-context";

export const getIncomeColumns = (
  t: TFunction,
  locale = "es",
): ColumnDef<IncomeResource>[] => {
  const dateLocale = locale === "en" ? "en-US" : "es-ES";

  return [
    {
      accessorKey: "attributes.name",
      header: t("incomes.columns.name"),
    },
    {
      accessorKey: "attributes.category",
      header: t("incomes.columns.category"),
      cell: ({ row }) => {
        const category = row.original.attributes.category?.data;
        return (
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: category?.attributes?.color || "#ccc" }}
            />
            <span className="text-sm text-muted-foreground">
              {category?.attributes?.name ?? t("incomes.columns.no_category")}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.church",
      header: t("incomes.columns.church"),
      cell: ({ row }) => {
        const { church } = row.original.attributes;
        return (
          <CellChurch
            id={row.original.attributes.church_id}
            name={church.data.name}
            address={church.data.address}
            email={church.data.email}
          />
        );
      },
    },
    {
      accessorKey: "attributes.date",
      header: t("incomes.columns.date"),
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
      header: t("incomes.columns.donor"),
      cell: ({ row }) => {
        const { donor, memeber } = row.original.attributes;
        const member = memeber?.data;
        if (member) {
          const fullName =
            `${member.first_name ?? ""} ${member.last_name ?? ""}`.trim();
          return (
            <div className="flex items-center gap-2">
              <UserAvatar name={fullName} />
              <div>
                <div className="font-medium">{fullName}</div>
                <div className="text-xs text-muted-foreground">
                  {member.email}
                </div>
              </div>
            </div>
          );
        }
        return <span className="text-sm font-medium">{donor ?? "—"}</span>;
      },
    },
    {
      accessorKey: "attributes.amount",
      header: t("incomes.columns.amount"),
      cell: ({ row }) => (
        <span className="font-medium text-green-600 dark:text-green-400">
          +{formatPrice(row.original.attributes.amount)}
        </span>
      ),
    },
    {
      accessorKey: "metadata",
      header: t("incomes.columns.metadata"),
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="text-xs text-muted-foreground">
            <div>{t("incomes.columns.created_at", { date: created_at })}</div>
            <div>{t("incomes.columns.updated_at", { date: updated_at })}</div>
          </div>
        );
      },
    },
  ];
};

export const incomeColumns = getIncomeColumns((key) => String(key));
