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

const statusConfig = {
  draft: { label: "Borrador", icon: FileText, variant: "secondary" as const, color: "text-gray-500" },
  sent: { label: "Enviada", icon: Send, variant: "default" as const, color: "text-blue-500" },
  paid: { label: "Pagada", icon: CheckCircle2, variant: "default" as const, color: "text-green-500" },
  cancelled: { label: "Cancelada", icon: XCircle, variant: "destructive" as const, color: "text-red-500" },
  error: { label: "Error", icon: AlertCircle, variant: "destructive" as const, color: "text-red-500" },
}

const invoiceTypeConfig = {
  sale: { label: "Venta", icon: Receipt, variant: "default" as const },
  purchase: { label: "Compra", icon: ShoppingCart, variant: "secondary" as const },
}

export const invoiceColumns: ColumnDef<InvoiceResource>[] = [
  {
    id: "invoice_number",
    header: "Número",
    cell: ({ row }) => {
      const { invoice_number, prefix } = row.original.attributes
      return (
        <div className="font-medium">
          {prefix && <span className="text-muted-foreground">{prefix}-</span>}
          {invoice_number || "Sin número"}
        </div>
      )
    },
  },
  {
    id: "type",
    header: "Tipo",
    cell: ({ row }) => {
      const type = row.original.attributes.type as keyof typeof invoiceTypeConfig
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
    id: "customer_name",
    header: "Cliente",
    cell: ({ row }) => {
      const { customer_name, customer_identification } = row.original.attributes
      return (
        <div>
          <div className="font-medium">{customer_name || "Sin cliente"}</div>
          {customer_identification && (
            <div className="text-xs text-muted-foreground">{customer_identification}</div>
          )}
        </div>
      )
    },
  },
  {
    id: "status",
    header: "Estado",
    cell: ({ row }) => {
      const status = row.original.attributes.status as keyof typeof statusConfig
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
    header: "Proveedor",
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
    header: "Fecha Emisión",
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
    header: "Total",
    cell: ({ row }) => (
      <span className="font-medium text-green-600">
        {formatPrice(row.original.attributes.total_amount)}
      </span>
    ),
  },
  {
    id: "metadata",
    header: "Creado",
    cell: ({ row }) => {
      const { created_at, sent_at } = row.original.attributes
      return (
        <div className="text-xs text-gray-500">
          <div>{new Date(created_at).toLocaleDateString("es-ES")}</div>
          {sent_at && <div>Enviado: {new Date(sent_at).toLocaleDateString("es-ES")}</div>}
        </div>
      )
    },
  },
]
