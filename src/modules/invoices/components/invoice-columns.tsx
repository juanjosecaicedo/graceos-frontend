import type { ColumnDef } from "@tanstack/react-table"
import { formatPrice } from "@/lib/utils"
import type { InvoiceResource } from "@/modules/invoices/types/invoices"
import { Badge } from "@/components/ui/badge"
import CellChurch from "@/components/cell-chruch"
import { TFunction } from "@/context/i18n-context"
import { getStatusConfig, getInvoiceTypeConfig } from "./invoice-column-helpers"

export const getInvoiceColumns = (t: TFunction): ColumnDef<InvoiceResource>[] => {
  const statusConfig = getStatusConfig(t)
  const invoiceTypeConfig = getInvoiceTypeConfig(t)

  return [
    {
      id: "invoice_number",
      header: t("invoices.columns.number"),
      cell: ({ row }) => {
        const { invoice_number, prefix } = row.original.attributes
        return (
          <div className="font-medium">
            {prefix && <span className="text-muted-foreground">{prefix}-</span>}
            {invoice_number || t("invoices.columns.no_number")}
          </div>
        )
      },
    },
    {
      id: "type",
      header: t("invoices.columns.type"),
      cell: ({ row }) => {
        const type = row.original.attributes.type as keyof ReturnType<typeof getInvoiceTypeConfig>
        if (!type) return <span className="text-muted-foreground text-sm">-</span>
        const config = invoiceTypeConfig[type]
        if (!config) return <span className="text-muted-foreground text-sm">{type}</span>
        const Icon = config.icon
        return <Badge variant={config.variant} className="gap-1"><Icon className="h-3 w-3" />{config.label}</Badge>
      },
    },
    {
      id: "chuch",
      header: t("invoices.columns.church"),
      cell: ({ row }) => (
        <CellChurch id={row.original.attributes.church_id} name={row.original.attributes.church.data.name} address={row.original.attributes.church.data.address} email={row.original.attributes.church.data.email} />
      ),
    },
    {
      id: "customer_name",
      header: t("invoices.columns.customer"),
      cell: ({ row }) => {
        const { customer_name, customer_identification } = row.original.attributes
        return (
          <div>
            <div className="font-medium">{customer_name || t("invoices.columns.no_customer")}</div>
            {customer_identification && <div className="text-xs text-muted-foreground">{customer_identification}</div>}
          </div>
        )
      },
    },
    {
      id: "status",
      header: t("invoices.columns.status"),
      cell: ({ row }) => {
        const status = row.original.attributes.status as keyof ReturnType<typeof getStatusConfig>
        const config = statusConfig[status] || statusConfig.draft
        const Icon = config.icon
        return <Badge variant={config.variant} className="gap-1"><Icon className={`h-3 w-3 ${config.color}`} />{config.label}</Badge>
      },
    },
    {
      id: "provider",
      header: t("invoices.columns.provider"),
      cell: ({ row }) => <Badge variant="outline" className="capitalize">{row.original.attributes.provider || "-"}</Badge>,
    },
    {
      id: "total_amount",
      header: t("invoices.columns.total"),
      cell: ({ row }) => <span className="font-medium text-green-600">{formatPrice(row.original.attributes.total_amount)}</span>,
    },
  ]
}

export const invoiceColumns = getInvoiceColumns(((key: string) => key) as unknown as TFunction)
