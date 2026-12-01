import { useMemo } from "react"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { InvoiceFilters, InvoiceResource } from "../types/invoices"
import { useInvoicesQueries } from "./useInvoicesQueries"
import { useInvoicesMutations } from "./useInvoicesMutations"

export const INVOICES_TABLE_SCHEMA = {
  type: { type: "string", defaultValue: "all", allowedValues: ["all", "sale", "purchase"] },
  status: {
    type: "string",
    defaultValue: "all",
    allowedValues: ["all", "draft", "sent", "paid", "cancelled", "error"],
  },
  provider: { type: "string", defaultValue: "all", allowedValues: ["all", "dataico", "siigo"] },
  church_id: { type: "number" },
} as const

export function useInvoicesTableState() {
  const urlState = useTableUrlState({
    schema: INVOICES_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 10,
  })

  const filtersData: InvoiceFilters = useMemo(
    () => ({
      search: urlState.search || undefined,
      type: urlState.filters.type === "all" ? undefined : urlState.filters.type,
      status: urlState.filters.status === "all" ? undefined : urlState.filters.status,
      provider: urlState.filters.provider === "all" ? undefined : urlState.filters.provider,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      per_page: urlState.perPage,
    }),
    [
      urlState.search,
      urlState.filters.type,
      urlState.filters.status,
      urlState.filters.provider,
      urlState.filters.church_id,
      urlState.page,
      urlState.perPage,
    ]
  )

  const { invoices: queryResult } = useInvoicesQueries(filtersData)
  const { data, isLoading: loading, refetch } = queryResult
  const { deleteInvoice, sendToProvider } = useInvoicesMutations()
  const invoices = useMemo(() => data?.data ?? [], [data])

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

  return {
    urlState,
    invoices,
    total: data?.meta?.total ?? 0,
    loading: loading || deleteInvoice.isPending || sendToProvider.isPending,
    refetch,
    deleteInvoice,
    handleSend,
  }
}
