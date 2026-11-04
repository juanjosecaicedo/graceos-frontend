import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/utils";
import { ExpenseResource } from "@/modules/expenses/types/expenses";
import CellChurch from "@/components/cell-chruch";
import type { TFunction } from "@/context/i18n-context";

export const getExpenseColumns = (
  t: TFunction,
  locale = "es",
): ColumnDef<ExpenseResource>[] => {
  const dateLocale = locale === "en" ? "en-US" : "es-ES";

  return [
    {
      accessorKey: "attributes.name",
      header: t("expenses.columns.name"),
      cell: ({ row }) => <span>{row.original.attributes.name}</span>,
    },
    {
      accessorKey: "attributes.category",
      header: t("expenses.columns.category"),
      cell: ({ row }) => {
        const { category } = row.original.attributes;
        return (
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: category?.data?.color || "#ccc" }}
            />
            <span className="text-sm text-gray-500">
              {category?.data?.name ?? t("expenses.columns.no_category")}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.church",
      header: t("expenses.columns.church"),
      cell: ({ row }) => {
        const attrs = row.original.attributes;
        return (
          <CellChurch
            id={row.original.attributes.church_id}
            name={attrs.church.data.name}
            address={attrs.church.data.address}
            email={attrs.church.data.email}
          />
        );
      },
    },
    {
      accessorKey: "attributes.date",
      header: t("expenses.columns.date"),
      cell: ({ row }) => (
        <span className="text-sm text-gray-500">
          {new Date(row.original.attributes.date).toLocaleDateString(dateLocale, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          })}
        </span>
      ),
    },
    {
      accessorKey: "attributes.amount",
      header: t("expenses.columns.amount"),
      cell: ({ row }) => (
        <span className="font-medium text-red-600">
          -{formatPrice(Number(row.original.attributes.amount))}
        </span>
      ),
    },
    {
      accessorKey: "metadata",
      header: t("expenses.columns.metadata"),
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="text-xs text-gray-500">
            <div>{t("expenses.columns.created_at", { date: created_at })}</div>
            <div>{t("expenses.columns.updated_at", { date: updated_at })}</div>
          </div>
        );
      },
    },
  ];
};

export const expenseColumns = getExpenseColumns((key) => String(key));
