"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/data-table"
import { usePermissions } from "@/components/auth/permission-guard"
import type { InvoiceResource } from "@/modules/invoices/types/invoices"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import { useInvoicesTableState } from "../hooks/useInvoicesTableState"
import { getInvoiceColumns } from "./invoice-columns"
import { InvoiceItemsDialog } from "./invoice-items-dialog"
import { InvoiceCustomActions } from "./invoice-custom-actions"
import { getInvoiceTableFilters } from "./invoice-table-filters"
import { InvoicesToolbar } from "./invoices-toolbar"

export default function InvoicesContent() {
  const { t } = useTranslation()
  const { get } = useSettings()
  const billing_software = get<string>("finance_billing_software")
  const router = useRouter()
  const [is_dialog_open, set_is_dialog_open] = useState(false)
  const [selected_invoice, set_selected_invoice] = useState<InvoiceResource | null>(null)
  const permissions = usePermissions()
  const {
    urlState,
    invoices,
    total,
    loading,
    refetch,
    deleteInvoice,
    handleSend,
  } = useInvoicesTableState()

  return (
    <>
      <DataTable
        columns={getInvoiceColumns(t)}
        data={invoices}
        searchKey="customer_name"
        searchPlaceholder={t("invoices.table.search_placeholder")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        filters={getInvoiceTableFilters(urlState.filters, urlState.setFilter, t)}
        onResetFilters={urlState.resetFilters}
        loading={loading}
        onDelete={permissions.hasPermission("delete_invoices") ? async (id) => {
          await deleteInvoice.mutateAsync(String(id))
          refetch()
        } : undefined}
        onEdit={permissions.hasPermission("edit_invoices") ? (i) => router.push(`/finances/invoices/${i.id}/edit`) : undefined}
        onRefresh={refetch}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(cId) => urlState.setFilter("church_id", cId ?? undefined)}
        toolbar={<InvoicesToolbar t={t} />}
        actions={(inv) => (
          <InvoiceCustomActions
            invoice={inv}
            billing_software={billing_software ?? undefined}
            onManageItems={(item) => {
              set_selected_invoice(item)
              set_is_dialog_open(true)
            }}
            onSendToProvider={handleSend}
            t={t}
          />
        )}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("invoices.table.empty_message")}
        showConfirmOnDelete={true}
      />
      <InvoiceItemsDialog invoice={selected_invoice} isOpen={is_dialog_open} onOpenChange={set_is_dialog_open} />
    </>
  )
}
