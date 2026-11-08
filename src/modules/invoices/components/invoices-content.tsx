"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/data-table"
import { usePermissions } from "@/components/auth/permission-guard"
import { handleGenericFilterChange } from "@/lib/utils"
import type { InvoiceResource, InvoiceFilters } from "@/modules/invoices/types/invoices"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import { useInvoicesQueries } from "../hooks/useInvoicesQueries"
import { useInvoicesMutations } from "../hooks/useInvoicesMutations"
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
  const [filters_data, set_filters_data] = useState<InvoiceFilters>({ page: 1, per_page: 10 })
  const { invoices: query_result } = useInvoicesQueries(filters_data)
  const { data, isLoading: loading, refetch } = query_result
  const { deleteInvoice, sendToProvider } = useInvoicesMutations()

  const invoices = useMemo(() => data?.data ?? [], [data])
  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 10,
      total: data?.meta?.total ?? 0,
    }),
    [data]
  )

  const handleSend = async (inv: InvoiceResource, provider: "dataico" | "siigo") => {
    await sendToProvider.mutateAsync({
      id: inv.id,
      data: {
        type: inv.attributes.type ?? "sale",
        provider,
        mail: true,
        stamp: true,
        send_email: true,
      },
    })
    refetch()
  }

  return (
    <>
      <DataTable
        columns={getInvoiceColumns(t)}
        data={invoices}
        searchKey="customer_name"
        searchPlaceholder={t("invoices.table.search_placeholder")}
        filters={getInvoiceTableFilters(filters_data, set_filters_data, t)}
        loading={loading || deleteInvoice.isPending || sendToProvider.isPending}
        onDelete={permissions.hasPermission("delete_invoices") ? async (id) => {
          await deleteInvoice.mutateAsync(String(id))
          refetch()
        } : undefined}
        onEdit={permissions.hasPermission("edit_invoices") ? (i) => router.push(`/finances/invoices/${i.id}/edit`) : undefined}
        onRefresh={refetch}
        pagination={{
          ...pagination,
          onPageChange: (p) => handleGenericFilterChange("page", p, set_filters_data),
          onPageSizeChange: (ps) => handleGenericFilterChange("per_page", ps, set_filters_data),
        }}
        onChangeChurch={(cId) => handleGenericFilterChange("church_id", cId, set_filters_data)}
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
