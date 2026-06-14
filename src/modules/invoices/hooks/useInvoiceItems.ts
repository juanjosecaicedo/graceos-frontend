import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { InvoiceItemsApi } from "../api-client/invoiceItems"
import { useToast } from "@/hooks/use-toast"
import type { CreateInvoiceItemBody, UpdateInvoiceItemBody } from "../types/invoices"

export function useInvoiceItems(invoiceId: number) {
  return useQuery({
    queryKey: ["invoice-items", invoiceId],
    queryFn: () => InvoiceItemsApi.getItems(invoiceId),
    enabled: !!invoiceId,
  })
}

export function useCreateInvoiceItem(invoiceId: number) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: CreateInvoiceItemBody) => InvoiceItemsApi.createItem(invoiceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-items", invoiceId] })
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast({ title: "Item creado", description: "El item se ha agregado correctamente a la factura" })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el item",
        variant: "destructive",
      })
    },
  })
}

export function useUpdateInvoiceItem(invoiceId: number) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ itemId, data }: { itemId: number; data: UpdateInvoiceItemBody }) =>
      InvoiceItemsApi.updateItem(invoiceId, itemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-items", invoiceId] })
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast({ title: "Item actualizado", description: "El item se ha actualizado correctamente" })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el item",
        variant: "destructive",
      })
    },
  })
}

export function useDeleteInvoiceItem(invoiceId: number) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (itemId: number) => InvoiceItemsApi.deleteItem(invoiceId, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-items", invoiceId] })
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast({ title: "Item eliminado", description: "El item se ha eliminado correctamente" })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar el item",
        variant: "destructive",
      })
    },
  })
}
