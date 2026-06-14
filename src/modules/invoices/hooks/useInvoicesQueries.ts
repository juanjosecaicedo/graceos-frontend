import { useQuery } from "@tanstack/react-query"
import { InvoicesApi } from "../api-client/invoices"
import type { InvoiceFilters } from "../types/invoices"

export const useInvoicesQueries = (filters?: InvoiceFilters) => {
  const invoices = useQuery({
    queryKey: ["invoices", filters],
    queryFn: () => InvoicesApi.index(filters ?? {}),
  })

  return { invoices }
}

export const useInvoiceQuery = (id: string) => {
  return useQuery({
    queryKey: ["invoice", id],
    queryFn: () => InvoicesApi.get(id),
    enabled: !!id,
  })
}
