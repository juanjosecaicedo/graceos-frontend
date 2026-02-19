import type { ColumnDef } from "@tanstack/react-table";
import { formatPrice } from "@/lib/utils";
import { Invoice } from "@/modules/invoices/types/invoices";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Clock,
  XCircle,
  Send,
  FileText,
  AlertCircle,
  ShoppingCart,
  Receipt
} from "lucide-react";

const statusConfig = {
  draft: {
    label: "Borrador",
    icon: FileText,
    variant: "secondary" as const,
    color: "text-gray-500",
  },
  sent: {
    label: "Enviada",
    icon: Send,
    variant: "default" as const,
    color: "text-blue-500",
  },
  paid: {
    label: "Pagada",
    icon: CheckCircle2,
    variant: "default" as const,
    color: "text-green-500",
  },
  cancelled: {
    label: "Cancelada",
    icon: XCircle,
    variant: "destructive" as const,
    color: "text-red-500",
  },
  error: {
    label: "Error",
    icon: AlertCircle,
    variant: "destructive" as const,
    color: "text-red-500",
  },
};

const invoiceTypeConfig = {
  sale: {
    label: "Venta",
    icon: Receipt,
    variant: "default" as const,
  },
  purchase: {
    label: "Compra",
    icon: ShoppingCart,
    variant: "secondary" as const,
  },
};

export const invoiceColumns: ColumnDef<Invoice>[] = [
  {
    accessorKey: 'invoiceNumber',
    header: 'Número',
    cell: ({ row }) => {
      const { invoiceNumber, prefix } = row.original;
      return (
        <div className="font-medium">
          {prefix && <span className="text-muted-foreground">{prefix}</span>}
          {invoiceNumber || 'Sin número'}
        </div>
      );
    }
  },
  {
    accessorKey: 'invoiceType',
    header: 'Tipo',
    cell: ({ row }) => {
      const invoiceType = row.getValue('invoiceType') as keyof typeof invoiceTypeConfig;
      if (!invoiceType) return <span className="text-muted-foreground text-sm">-</span>;
      const config = invoiceTypeConfig[invoiceType];
      if (!config) return <span className="text-muted-foreground text-sm">{invoiceType}</span>;
      const Icon = config.icon;
      return (
        <Badge variant={config.variant} className="gap-1">
          <Icon className="h-3 w-3" />
          {config.label}
        </Badge>
      );
    }
  },
  {
    accessorKey: 'customerName',
    header: 'Cliente',
    cell: ({ row }) => {
      const { customerName, customerIdentification } = row.original;
      return (
        <div>
          <div className="font-medium">{customerName || 'Sin cliente'}</div>
          {customerIdentification && (
            <div className="text-xs text-muted-foreground">
              {customerIdentification}
            </div>
          )}
        </div>
      );
    }
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as keyof typeof statusConfig;
      const config = statusConfig[status] || statusConfig.draft;
      const Icon = config.icon;

      return (
        <Badge variant={config.variant} className="gap-1">
          <Icon className={`h-3 w-3 ${config.color}`} />
          {config.label}
        </Badge>
      );
    }
  },
  {
    accessorKey: 'provider',
    header: 'Proveedor',
    cell: ({ row }) => {
      const provider = row.getValue('provider') as string;
      if (!provider) return <span className="text-muted-foreground text-sm">-</span>;

      return (
        <Badge variant="outline" className="capitalize">
          {provider}
        </Badge>
      );
    }
  },
  {
    accessorKey: 'issueDate',
    header: 'Fecha Emisión',
    cell: ({ row }) => {
      return (
        <span className="text-sm text-gray-500">
          {new Date(row.getValue('issueDate')).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          })}
        </span>
      );
    }
  },
  {
    accessorKey: 'totalAmount',
    header: 'Total',
    cell: ({ row }) => {
      const { totalAmount } = row.original;
      return (
        <span className="font-medium text-green-600">
          {formatPrice(totalAmount)}
        </span>
      );
    }
  },
  {
    accessorKey: 'church',
    header: 'Iglesia',
    cell: ({ row }) => {
      const { church } = row.original;
      return (
        <Badge variant="outline">
          {church?.name || 'Sin iglesia'}
        </Badge>
      );
    }
  },
  {
    accessorKey: 'metadata',
    header: 'Metadatos',
    cell: ({ row }) => {
      const { createdAt, updatedAt, sentAt } = row.original;
      return (
        <div className="text-xs text-gray-500">
          <div>Creado: {new Date(createdAt).toLocaleDateString('es-ES')}</div>
          {sentAt && (
            <div>Enviado: {new Date(sentAt).toLocaleDateString('es-ES')}</div>
          )}
        </div>
      );
    }
  }
];
