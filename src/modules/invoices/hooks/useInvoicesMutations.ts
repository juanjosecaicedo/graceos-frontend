import { useMutation, useQueryClient } from "@tanstack/react-query"
import { InvoicesApi } from "../api-client/invoices"
import { useToast } from "@/hooks/use-toast"
import type { CreateInvoiceBody, UpdateInvoiceBody } from "../types/invoices"

export const useInvoicesMutations = () => {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const createInvoice = useMutation({
    mutationFn: (data: CreateInvoiceBody) => InvoicesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast({ title: "Factura creada", description: "La factura ha sido creada exitosamente" })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la factura",
        variant: "destructive",
      })
    },
  })

  const updateInvoice = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInvoiceBody }) =>
      InvoicesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast({ title: "Factura actualizada", description: "La factura ha sido actualizada exitosamente" })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la factura",
        variant: "destructive",
      })
    },
  })

  const deleteInvoice = useMutation({
    mutationFn: (id: string) => InvoicesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast({ title: "Factura eliminada", description: "La factura ha sido eliminada exitosamente" })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar la factura",
        variant: "destructive",
      })
    },
  })

  const sendToProvider = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: { provider?: "dataico" | "siigo"; send_email?: boolean; email_addresses?: string[] }
    }) => InvoicesApi.sendToProvider(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast({ title: "Factura enviada", description: "La factura ha sido enviada al proveedor exitosamente" })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar la factura",
        variant: "destructive",
      })
    },
  })

  return { createInvoice, updateInvoice, deleteInvoice, sendToProvider }
}
