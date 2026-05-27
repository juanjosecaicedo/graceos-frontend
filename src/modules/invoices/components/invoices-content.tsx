'use client'

import { useMemo, useState } from "react";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InvoiceFormData, invoiceFormSchema } from "@/modules/invoices/validations";
import { clearPrice, handleGenericFilterChange } from "@/lib/utils";
import { Invoice, Filters } from "@/modules/invoices/types/invoices";
import { useInvoicesQueries } from "../hooks/useInvoicesQueries";
import { useInvoicesMutations } from "../hooks/useInvoicesMutations";
import { invoiceColumns } from "./invoice-columns";
import { InvoiceFormDialog } from "./invoice-form-dialog";
import { InvoiceItemsDialog } from "./invoice-items-dialog";
import { Send, FileCheck, ScaleIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useSettings } from "@/context/settings-context";

export default function InvoicesContent() {
  const { get } = useSettings();
  const billingSoftware = get<string>('finance_billing_software');
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isItemsDialogOpen, setIsItemsDialogOpen] = useState(false)
  const [selectedInvoiceForItems, setSelectedInvoiceForItems] = useState<Invoice | null>(null)
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_invoices')
  const canDelete = permissions.hasPermission('delete_invoices')

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { invoices: queryResult } = useInvoicesQueries(filtersData)
  const { data, isLoading: loadingInvoices, refetch } = queryResult
  const invoices = useMemo(() => data?.data || [], [data])
  const pagination = useMemo(() => ({
    page: data?.meta?.page || 1,
    pageSize: data?.meta?.perPage || 10,
    total: data?.meta?.total || 0,
  }), [data])

  const {
    createInvoice,
    updateInvoice,
    deleteInvoice,
    sendToProvider
  } = useInvoicesMutations()

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      invoiceType: "sale",
      issueDate: new Date(),
      totalAmount: 0,
    }
  })

  const onSubmit = async (data: InvoiceFormData) => {
    if (!selectedInvoice) {
      await createInvoice.mutateAsync({
        ...data,
        invoiceType: data.invoiceType,
        issueDate: data.issueDate.toISOString(),
        dueDate: data.dueDate?.toISOString(),
        commercialUserId: data.commercialUserId,
        sendImmediately: data.sendImmediately,
        expenseId: data.expenseId,
      })
    } else {
      await updateInvoice.mutateAsync({
        id: selectedInvoice.id,
        data: {
          customerName: data.customerName,
          customerIdentification: data.customerIdentification,
          customerEmail: data.customerEmail,
          commercialUserId: data.commercialUserId,
          notes: data.notes,
          dueDate: data.dueDate?.toISOString(),
        }
      })
    }

    form.reset()
    setIsDialogOpen(false)
    setSelectedInvoice(null)
  }

  const handleEdit = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    form.reset({
      invoiceType: (invoice.invoiceType as "sale" | "purchase") || "sale",
      churchId: invoice.churchId,
      issueDate: new Date(invoice.issueDate),
      dueDate: invoice.dueDate ? new Date(invoice.dueDate) : undefined,
      totalAmount: clearPrice(invoice.totalAmount),
      customerName: invoice.customerName,
      customerIdentification: invoice.customerIdentification,
      customerEmail: invoice.customerEmail,
      notes: invoice.notes,
      prefix: invoice.prefix,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    await deleteInvoice.mutateAsync(Number(id))
    refetch()
  }

  const handleSendToProvider = async (invoice: Invoice, provider: 'dataico' | 'siigo' = 'dataico') => {
    try {
      await sendToProvider.mutateAsync({
        id: invoice.id,
        data: {
          provider: provider,
          sendEmail: true,
        }
      })
      refetch()
    } catch (error) {
      // Error is handled by the mutation
    }
  }

  const handleReset = () => {
    setSelectedInvoice(null)
    form.reset({
      invoiceType: "sale",
      issueDate: new Date(),
      totalAmount: 0,
    })
  }

  const isLoading = loadingInvoices ||
    createInvoice.isPending ||
    updateInvoice.isPending ||
    deleteInvoice.isPending ||
    sendToProvider.isPending

  const handleManageItems = (invoice: Invoice) => {
    setSelectedInvoiceForItems(invoice)
    setIsItemsDialogOpen(true)
  }

  // Custom actions for each row
  const customActions = (invoice: Invoice) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          Acciones
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleManageItems(invoice)}>
          <FileCheck className="mr-2 h-4 w-4" />
          Gestionar Items
        </DropdownMenuItem>
        {invoice.status === 'draft' && (
          <>
            {billingSoftware === 'dataico' && (
              <DropdownMenuItem onClick={() => handleSendToProvider(invoice, 'dataico')}>
                <Send className="mr-2 h-4 w-4" />
                Enviar a Dataico
              </DropdownMenuItem>
            )}
            {billingSoftware === 'siigo' && (
              <DropdownMenuItem onClick={() => handleSendToProvider(invoice, 'siigo')}>
                <Send className="mr-2 h-4 w-4" />
                Enviar a Siigo
              </DropdownMenuItem>
            )}
          </>
        )}
        {invoice.status === 'sent' && (
          <DropdownMenuItem>
            <FileCheck className="mr-2 h-4 w-4" />
            Ver en Proveedor ({invoice.provider})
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
        searchKey="customerName"
        searchPlaceholder="Buscar por cliente..."
        filters={[
          {
            key: "invoiceType",
            label: "Tipo",
            options: [
              { label: "Todos", value: "all" },
              { label: "Factura de Ventas", value: "sale" },
              { label: "Factura de Compras", value: "purchase" },
            ],
            value: filtersData.invoiceType || "all",
            onChange: (value) => {
              handleGenericFilterChange('invoiceType', value, setFiltersData)
            },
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
            value: filtersData.status || "all",
            onChange: (value) => {
              handleGenericFilterChange('status', value, setFiltersData)
            },
          },
          {
            key: "provider",
            label: "Proveedor",
            options: [
              { label: "Todos", value: "all" },
              { label: "Dataico", value: "dataico" },
              { label: "Siigo", value: "siigo" },
            ],
            value: filtersData.provider || "all",
            onChange: (value) => {
              handleGenericFilterChange('provider', value, setFiltersData)
            },
          },
        ]}
        loading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={refetch}
        pagination={{
          ...pagination,
          onPageChange: (page) => {
            handleGenericFilterChange('page', page, setFiltersData)
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange('perPage', pageSize, setFiltersData)
          }
        }}
        onChangeChurch={(churchId) => {
          handleGenericFilterChange('churchId', churchId, setFiltersData)
        }}
        toolbar={
          <PermissionGuard permissions={["create_invoices"]}>
            <Button
              variant="outline"
              asChild
            >
              <Link href="/finances/invoices/rules">
                <ScaleIcon className="mr-2 h-4 w-4" />
                Reglas de facturación
              </Link>
            </Button>
            <InvoiceFormDialog
              isOpen={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              form={form}
              onSubmit={onSubmit}
              selectedInvoice={selectedInvoice}
              onReset={handleReset}
            />
            <InvoiceItemsDialog
              invoice={selectedInvoiceForItems}
              isOpen={isItemsDialogOpen}
              onOpenChange={setIsItemsDialogOpen}
            />
          </PermissionGuard>
        }
        actions={customActions}
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron facturas."
        showConfirmOnDelete={true}
      />
    </>
  )
}
