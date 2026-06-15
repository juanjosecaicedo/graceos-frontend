import type { ColumnDef } from "@tanstack/react-table"
import { formatPrice } from "@/lib/utils"
import type { InvoiceResource } from "@/modules/invoices/types/invoices"
import { Badge } from "@/components/ui/badge"
import {
  CheckCircle2,
  XCircle,
  Send,
  FileText,
  AlertCircle,
  ShoppingCart,
  Receipt,
} from "lucide-react"
import CellChurch from "@/components/cell-chruch"

type TFunction = (key: string) => string

const getStatusConfig = (t: TFunction) => ({
  draft: { label: t("invoices.status.draft"), icon: FileText, variant: "secondary" as const, color: "text-gray-500" },
  sent: { label: t("invoices.status.sent"), icon: Send, variant: "default" as const, color: "text-blue-500" },
  paid: { label: t("invoices.status.paid"), icon: CheckCircle2, variant: "default" as const, color: "text-green-500" },
  cancelled: { label: t("invoices.status.cancelled"), icon: XCircle, variant: "destructive" as const, color: "text-red-500" },
  error: { label: t("invoices.status.error"), icon: AlertCircle, variant: "destructive" as const, color: "text-red-500" },
})

const getInvoiceTypeConfig = (t: TFunction) => ({
  sale: { label: t("invoices.type.sale"), icon: Receipt, variant: "default" as const },
  purchase: { label: t("invoices.type.purchase"), icon: ShoppingCart, variant: "secondary" as const },
})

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
        return (
          <Badge variant={config.variant} className="gap-1">
            <Icon className="h-3 w-3" />
            {config.label}
          </Badge>
        )
      },
    },
    {
      id: "chuch",
      header: t("invoices.columns.church"),
      cell: ({ row }) => {
        const { church } = row.original.attributes
        return (
          <CellChurch
            id={row.original.attributes.church_id}
            name={church.data.name}
            address={church.data.address}
            email={church.data.email}
          />
        )
      },
    },
    {
      id: "customer_name",
      header: t("invoices.columns.customer"),
      cell: ({ row }) => {
        const { customer_name, customer_identification } = row.original.attributes
        return (
          <div>
            <div className="font-medium">{customer_name || t("invoices.columns.no_customer")}</div>
            {customer_identification && (
              <div className="text-xs text-muted-foreground">{customer_identification}</div>
            )}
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
        return (
          <Badge variant={config.variant} className="gap-1">
            <Icon className={`h-3 w-3 ${config.color}`} />
            {config.label}
          </Badge>
        )
      },
    },
    {
      id: "provider",
      header: t("invoices.columns.provider"),
      cell: ({ row }) => {
        const { provider } = row.original.attributes
        if (!provider) return <span className="text-muted-foreground text-sm">-</span>
        return (
          <Badge variant="outline" className="capitalize">
            {provider}
          </Badge>
        )
      },
    },
    {
      id: "issue_date",
      header: t("invoices.columns.issue_date"),
      cell: ({ row }) => (
        <span className="text-sm text-gray-500">
          {new Date(row.original.attributes.issue_date).toLocaleDateString("es-ES", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          })}
        </span>
      ),
    },
    {
      id: "total_amount",
      header: t("invoices.columns.total"),
      cell: ({ row }) => (
        <span className="font-medium text-green-600">
          {formatPrice(row.original.attributes.total_amount)}
        </span>
      ),
    },
    {
      id: "metadata",
      header: t("invoices.columns.created"),
      cell: ({ row }) => {
        const { created_at, sent_at } = row.original.attributes
        return (
          <div className="text-xs text-gray-500">
            <div>{created_at}</div>
            {sent_at && (
              <div>
                {t("invoices.columns.sent_at")}: {new Date(sent_at).toLocaleDateString("es-ES")}
              </div>
            )}
          </div>
        )
      },
    },
  ]
}

export const invoiceColumns = getInvoiceColumns((key) => key)
