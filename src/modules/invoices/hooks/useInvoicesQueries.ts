import { useQuery } from "@tanstack/react-query";
import { InvoicesApi } from "../api-client/invoices";
import { Filters } from "../types/invoices";

export const useInvoicesQueries = (filters?: Filters & { page?: number; perPage?: number }) => {
  const invoices = useQuery({
    queryKey: ["invoices", filters],
    queryFn: () => InvoicesApi.index(filters || {}),
  });

  return {
    invoices,
  };
};

export const useInvoiceQuery = (id: number) => {
  return useQuery({
    queryKey: ["invoice", id],
    queryFn: () => InvoicesApi.get(id),
    enabled: !!id,
  });
};
