import type { ColumnDef } from "@tanstack/react-table"
import { ColorDot } from "@/components/ui/color-dot"
import { Badge } from "@/components/ui/badge"
import type { TFunction } from "@/context/i18n-context"
import type { DonationCategoryResource } from "@/modules/donation-categories/types"

export function getDonationCategoryColumns(t: TFunction): ColumnDef<DonationCategoryResource>[] {
  return [
    {
      accessorKey: "attributes.name",
      header: t("donation_categories.columns.name"),
      cell: ({ row }) => {
        const { name, color } = row.original.attributes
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
      header: t("donation_categories.columns.description"),
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.attributes.description || t("donation_categories.columns.no_description")}
        </span>
      ),
    },
    {
      accessorKey: "attributes.color",
      header: t("donation_categories.columns.color"),
      cell: ({ row }) => (
        <Badge style={{ backgroundColor: row.original.attributes.color }}>
          {row.original.attributes.color}
        </Badge>
      ),
    },
    {
      accessorKey: "metadata",
      header: t("donation_categories.columns.metadata"),
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes
        return (
          <div className="text-xs text-muted-foreground">
            <div>{t("donation_categories.columns.created")} {new Date(created_at).toLocaleDateString()}</div>
            <div>{t("donation_categories.columns.updated")} {new Date(updated_at).toLocaleDateString()}</div>
          </div>
        )
      },
    },
  ]
}

