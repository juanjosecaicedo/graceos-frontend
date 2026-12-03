import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ExpensesApi } from "@/modules/expenses/api-client/expenses"
import { ApiError } from "@/types/Api"
import type { ExpenseResource } from "@/modules/expenses/types/expenses"
import type { ExpenseFormData } from "@/modules/expenses/validations"
import { toast } from "@/lib/toast"
import { format } from "date-fns"
import { useTranslation } from "@/context/i18n-context"

type UpdatePayload = Partial<ExpenseFormData> & { id: string | number }

export const useExpensesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: ExpenseResource }, ApiError, ExpenseFormData>({
    mutationFn: (formData) =>
      ExpensesApi.create({
        name: formData.name,
        amount: formData.amount,
        date: format(formData.date, "yyyy-MM-dd"),
        category_id: formData.categoryId,
        church_id: formData.churchId,
      }),
    onError: (error) => {
      toast.error(t("expenses.messages.create_error"), { description: error.message })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("expenses.messages.create_success"), {
        description: t("expenses.messages.name_desc", { name: newItem.name }),
      })
      queryClient.invalidateQueries({ queryKey: ["expenses"] })
    },
  })

  const update = useMutation<{ data: ExpenseResource }, ApiError, UpdatePayload>({
    mutationFn: ({ id, ...formData }) =>
      ExpensesApi.update(id, {
        ...(formData.name && { name: formData.name }),
        ...(formData.amount !== undefined && { amount: formData.amount }),
        ...(formData.date && { date: format(formData.date, "yyyy-MM-dd") }),
        ...(formData.categoryId !== undefined && { category_id: formData.categoryId }),
        ...(formData.churchId !== undefined && { church_id: formData.churchId }),
      }),
    onError: (error) => {
      toast.error(t("expenses.messages.update_error"), { description: error.message })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("expenses.messages.update_success"), {
        description: t("expenses.messages.name_desc", { name: newItem.name ?? "" }),
      })
      queryClient.invalidateQueries({ queryKey: ["expenses"] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => ExpensesApi.delete(id),
    onError: (error) => {
      toast.error(t("expenses.messages.delete_error"), { description: error.message })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] })
      toast.success(t("expenses.messages.delete_success"))
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
