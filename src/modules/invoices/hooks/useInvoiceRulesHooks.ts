import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"
import { InvoiceRulesApi, CreateRuleData } from "../api-client/invoiceRules"

export const useInvoiceRulesQueries = (churchId?: number) => {
  const rules = useQuery({
    queryKey: ["invoice-rules", churchId],
    queryFn: () => InvoiceRulesApi.getAll(churchId),
  })

  return { rules }
}

export const useInvoiceRulesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const createRule = useMutation({
    mutationFn: (data: CreateRuleData) => InvoiceRulesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] })
      toast.success(t("invoices.rules.messages.created"), {
        description: t("invoices.rules.messages.created_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.rules.messages.create_error"),
      })
    },
  })

  const updateRule = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreateRuleData> }) =>
      InvoiceRulesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] })
      toast.success(t("invoices.rules.messages.updated"), {
        description: t("invoices.rules.messages.updated_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.rules.messages.update_error"),
      })
    },
  })

  const deleteRule = useMutation({
    mutationFn: (id: number) => InvoiceRulesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] })
      toast.success(t("invoices.rules.messages.deleted"), {
        description: t("invoices.rules.messages.deleted_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.rules.messages.delete_error"),
      })
    },
  })

  const toggleRule = useMutation({
    mutationFn: (id: number) => InvoiceRulesApi.toggle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] })
      toast.success(t("invoices.rules.messages.toggled"), {
        description: t("invoices.rules.messages.toggled_description"),
      })
    },
    onError: (error: Error) => {
      toast.error(t("common.error"), {
        description: error.message || t("invoices.rules.messages.update_error"),
      })
    },
  })

  return { createRule, updateRule, deleteRule, toggleRule }
}
