import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"
import { InvoicesApi, type SendInvoiceToProviderPayload } from "../api-client/invoices"
import type { CreateInvoiceBody, UpdateInvoiceBody } from "../types/invoices"

export const useInvoicesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const createInvoice = useMutation({
    mutationFn: (data: CreateInvoiceBody) => InvoicesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast.success(t("invoices.messages.created"), {
        description: t("invoices.messages.created_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.messages.create_error"),
      })
    },
  })

  const updateInvoice = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInvoiceBody }) =>
      InvoicesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast.success(t("invoices.messages.updated"), {
        description: t("invoices.messages.updated_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.messages.update_error"),
      })
    },
  })

  const deleteInvoice = useMutation({
    mutationFn: (id: string) => InvoicesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast.success(t("invoices.messages.deleted"), {
        description: t("invoices.messages.deleted_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.messages.delete_error"),
      })
    },
  })

  const sendToProvider = useMutation({
    mutationFn: ({ id, data }: { id: string; data: SendInvoiceToProviderPayload }) =>
      InvoicesApi.sendToProvider(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] })
      toast.success(t("invoices.messages.sent"), {
        description: t("invoices.messages.sent_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.messages.send_error"),
      })
    },
  })

  return { createInvoice, updateInvoice, deleteInvoice, sendToProvider }
}
