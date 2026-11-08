import type { ColumnDef } from "@tanstack/react-table"
import { ColorDot } from "@/components/ui/color-dot"
import { Badge } from "@/components/ui/badge"
import type { TFunction } from "@/context/i18n-context"
import type { IncomeCategoryResource } from "@/modules/income-categories/types"

export function getIncomeCategoryColumns(t: TFunction): ColumnDef<IncomeCategoryResource>[] {
  return [
    {
      accessorKey: "attributes.name",
      header: t("income_categories.columns.name"),
      cell: ({ row }) => {
        const { color, name } = row.original.attributes
        return (
          <div className="flex items-center gap-2">
            <ColorDot color={color} />
            <span className="font-medium">{name}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "attributes.description",
      header: t("income_categories.columns.description"),
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.attributes.description || t("income_categories.columns.no_description")}
        </span>
      ),
    },
    {
      accessorKey: "attributes.color",
      header: t("income_categories.columns.color"),
      cell: ({ row }) => (
        <Badge style={{ backgroundColor: row.original.attributes.color }}>
          {row.original.attributes.color}
        </Badge>
      ),
    },
    {
      accessorKey: "metadata",
      header: t("income_categories.columns.metadata"),
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes
        return (
          <div className="text-xs text-muted-foreground">
            <div>{t("income_categories.columns.created")} {new Date(created_at).toLocaleDateString()}</div>
            <div>{t("income_categories.columns.updated")} {new Date(updated_at).toLocaleDateString()}</div>
          </div>
        )
      },
    },
  ]
}

