"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { DataTable } from "@/components/data-table"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import { handleGenericFilterChange } from "@/lib/utils"
import type { InvoiceResource, InvoiceFilters } from "@/modules/invoices/types/invoices"
import { useInvoicesQueries } from "../hooks/useInvoicesQueries"
import { useInvoicesMutations } from "../hooks/useInvoicesMutations"
import { invoiceColumns } from "./invoice-columns"
import { InvoiceItemsDialog } from "./invoice-items-dialog"
import { Send, FileCheck, ScaleIcon, Plus, Pencil } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSettings } from "@/context/settings-context"

export default function InvoicesContent() {
  const { get } = useSettings()
  const billing_software = get<string>("finance_billing_software")

  const [is_items_dialog_open, set_is_items_dialog_open] = useState(false)
  const [selected_invoice_for_items, set_selected_invoice_for_items] =
    useState<InvoiceResource | null>(null)

  const permissions = usePermissions()
  const can_edit = permissions.hasPermission("edit_invoices")
  const can_delete = permissions.hasPermission("delete_invoices")

  const [filters_data, set_filters_data] = useState<InvoiceFilters>({
    page: 1,
    per_page: 10,
  })

  const { invoices: query_result } = useInvoicesQueries(filters_data)
  const { data, isLoading: loading_invoices, refetch } = query_result
  const invoices = useMemo(() => data?.data ?? [], [data])
  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 10,
      total: data?.meta?.total ?? 0,
    }),
    [data]
  )

  const { deleteInvoice, sendToProvider } = useInvoicesMutations()

  const handle_delete = async (id: string | number) => {
    await deleteInvoice.mutateAsync(String(id))
    refetch()
  }

  const handle_send_to_provider = async (
    invoice: InvoiceResource,
    provider: "dataico" | "siigo" = "dataico"
  ) => {
    await sendToProvider.mutateAsync({
      id: invoice.id,
      data: { provider, send_email: true },
    })
    refetch()
  }

  const handle_manage_items = (invoice: InvoiceResource) => {
    set_selected_invoice_for_items(invoice)
    set_is_items_dialog_open(true)
  }

  const is_loading =
    loading_invoices || deleteInvoice.isPending || sendToProvider.isPending

  const custom_actions = (invoice: InvoiceResource) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          Acciones
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {can_edit && (
          <DropdownMenuItem asChild>
            <Link href={`/finances/invoices/${invoice.id}/editar`}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem onClick={() => handle_manage_items(invoice)}>
          <FileCheck className="mr-2 h-4 w-4" />
          Gestionar Items
        </DropdownMenuItem>

        {invoice.attributes.status === "draft" && (
          <>
            {billing_software === "dataico" && (
              <DropdownMenuItem onClick={() => handle_send_to_provider(invoice, "dataico")}>
                <Send className="mr-2 h-4 w-4" />
                Enviar a Dataico
              </DropdownMenuItem>
            )}
            {billing_software === "siigo" && (
              <DropdownMenuItem onClick={() => handle_send_to_provider(invoice, "siigo")}>
                <Send className="mr-2 h-4 w-4" />
                Enviar a Siigo
              </DropdownMenuItem>
            )}
          </>
        )}

        {invoice.attributes.status === "sent" && (
          <DropdownMenuItem>
            <FileCheck className="mr-2 h-4 w-4" />
            Ver en Proveedor ({invoice.attributes.provider})
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <>
      <DataTable
        columns={invoiceColumns}
        data={invoices}
        searchKey="customer_name"
        searchPlaceholder="Buscar por cliente..."
        filters={[
          {
            key: "type",
            label: "Tipo",
            options: [
              { label: "Todos", value: "all" },
              { label: "Factura de Ventas", value: "sale" },
              { label: "Factura de Compras", value: "purchase" },
            ],
            value: filters_data.type ?? "all",
            onChange: (value) => handleGenericFilterChange("type", value, set_filters_data),
          },
          {
            key: "status",
            label: "Estado",
            options: [
              { label: "Todos", value: "all" },
              { label: "Borrador", value: "draft" },
              { label: "Enviada", value: "sent" },
              { label: "Pagada", value: "paid" },
              { label: "Cancelada", value: "cancelled" },
              { label: "Error", value: "error" },
            ],
            value: filters_data.status ?? "all",
            onChange: (value) => handleGenericFilterChange("status", value, set_filters_data),
          },
          {
            key: "provider",
            label: "Proveedor",
            options: [
              { label: "Todos", value: "all" },
              { label: "Dataico", value: "dataico" },
              { label: "Siigo", value: "siigo" },
            ],
            value: filters_data.provider ?? "all",
            onChange: (value) => handleGenericFilterChange("provider", value, set_filters_data),
          },
        ]}
        loading={is_loading}
        onDelete={can_delete ? handle_delete : undefined}
        onRefresh={refetch}
        pagination={{
          ...pagination,
          onPageChange: (page) => handleGenericFilterChange("page", page, set_filters_data),
          onPageSizeChange: (pageSize) =>
            handleGenericFilterChange("per_page", pageSize, set_filters_data),
        }}
        onChangeChurch={(church_id) =>
          handleGenericFilterChange("church_id", church_id, set_filters_data)
        }
        toolbar={
          <PermissionGuard permissions={["create_invoices"]}>
            <Button variant="outline" asChild>
              <Link href="/finances/invoices/rules">
                <ScaleIcon className="mr-2 h-4 w-4" />
                Reglas de facturación
              </Link>
            </Button>
            <Button asChild>
              <Link href="/finances/invoices/crear">
                <Plus className="mr-2 h-4 w-4" />
                Nueva Factura
              </Link>
            </Button>
          </PermissionGuard>
        }
        actions={custom_actions}
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron facturas."
        showConfirmOnDelete={true}
      />

      <InvoiceItemsDialog
        invoice={selected_invoice_for_items}
        isOpen={is_items_dialog_open}
        onOpenChange={set_is_items_dialog_open}
      />
    </>
  )
}
