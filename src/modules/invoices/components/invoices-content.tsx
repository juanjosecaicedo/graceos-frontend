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
import { getInvoiceColumns } from "./invoice-columns"
import { InvoiceItemsDialog } from "./invoice-items-dialog"
import { Send, FileCheck, ScaleIcon, Plus, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSettings } from "@/context/settings-context"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/context/i18n-context"

export default function InvoicesContent() {
  const { t } = useTranslation()
  const { get } = useSettings()
  const billing_software = get<string>("finance_billing_software")
  const router = useRouter()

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
      data: {
        type: invoice.attributes.type ?? "sale",
        provider,
        mail: true,
        stamp: true,
        send_email: true,
      },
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
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("invoices.table.actions")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handle_manage_items(invoice)}>
          <FileCheck className="mr-2 h-4 w-4" />
          {t("invoices.table.manage_items")}
        </DropdownMenuItem>

        {invoice.attributes.status === "draft" && (
          <>
            {billing_software === "dataico" && (
              <DropdownMenuItem onClick={() => handle_send_to_provider(invoice, "dataico")}>
                <Send className="mr-2 h-4 w-4" />
                {t("invoices.table.send_to_dataico")}
              </DropdownMenuItem>
            )}
            {billing_software === "siigo" && (
              <DropdownMenuItem onClick={() => handle_send_to_provider(invoice, "siigo")}>
                <Send className="mr-2 h-4 w-4" />
                {t("invoices.table.send_to_siigo")}
              </DropdownMenuItem>
            )}
          </>
        )}

        {invoice.attributes.status === "sent" && (
          <DropdownMenuItem>
            <FileCheck className="mr-2 h-4 w-4" />
            {t("invoices.table.view_in_provider")} ({invoice.attributes.provider})
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <>
      <DataTable
        columns={getInvoiceColumns(t)}
        data={invoices}
        searchKey="customer_name"
        searchPlaceholder={t("invoices.table.search_placeholder")}
        filters={[
          {
            key: "type",
            label: t("invoices.filters.type"),
            options: [
              { label: t("invoices.filters.all"), value: "all" },
              { label: t("invoices.form.type_sale"), value: "sale" },
              { label: t("invoices.form.type_purchase"), value: "purchase" },
            ],
            value: filters_data.type ?? "all",
            onChange: (value) => handleGenericFilterChange("type", value, set_filters_data),
          },
          {
            key: "status",
            label: t("invoices.filters.status"),
            options: [
              { label: t("invoices.filters.all"), value: "all" },
              { label: t("invoices.filters.status_draft"), value: "draft" },
              { label: t("invoices.filters.status_sent"), value: "sent" },
              { label: t("invoices.filters.status_paid"), value: "paid" },
              { label: t("invoices.filters.status_cancelled"), value: "cancelled" },
              { label: t("invoices.filters.status_error"), value: "error" },
            ],
            value: filters_data.status ?? "all",
            onChange: (value) => handleGenericFilterChange("status", value, set_filters_data),
          },
          {
            key: "provider",
            label: t("invoices.filters.provider"),
            options: [
              { label: t("invoices.filters.all"), value: "all" },
              { label: "Dataico", value: "dataico" },
              { label: "Siigo", value: "siigo" },
            ],
            value: filters_data.provider ?? "all",
            onChange: (value) => handleGenericFilterChange("provider", value, set_filters_data),
          },
        ]}
        loading={is_loading}
        onDelete={can_delete ? handle_delete : undefined}
        onEdit={can_edit ? (item) => router.push(`/finances/invoices/${item.id}/edit`) : undefined}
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
                {t("invoices.table.billing_rules")}
              </Link>
            </Button>
            <Button asChild>
              <Link href="/finances/invoices/create">
                <Plus className="mr-2 h-4 w-4" />
                {t("invoices.table.new_invoice")}
              </Link>
            </Button>
          </PermissionGuard>
        }
        actions={custom_actions}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("invoices.table.empty_message")}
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
