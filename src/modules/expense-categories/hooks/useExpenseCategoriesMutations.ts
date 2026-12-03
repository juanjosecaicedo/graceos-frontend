import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"
import { ApiError } from "@/types/Api"
import type { ExpenseCategoryResource, CreateData, UpdateData } from "../types"
import { ExpenseCategoriesApi } from "../api-client/expense-categories"

export const useExpenseCategoriesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: ExpenseCategoryResource }, ApiError, CreateData>({
    mutationFn: (data) => ExpenseCategoriesApi.create(data),
    onError: (error) => {
      toast.error(t("expense_categories.create_error", { defaultValue: "Error" }), {
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("expense_categories.create_success", { defaultValue: "Categoría creada" }), {
        description: newItem.name,
      })
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] })
    },
  })

  const update = useMutation<{ data: ExpenseCategoryResource }, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }: UpdateData) => ExpenseCategoriesApi.update(id, data),
    onError: (error) => {
      toast.error(t("expense_categories.update_error", { defaultValue: "Error" }), {
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("expense_categories.update_success", { defaultValue: "Categoría actualizada" }), {
        description: newItem.name,
      })
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => ExpenseCategoriesApi.delete(id),
    onError: (error) => {
      toast.error(t("expense_categories.delete_error", { defaultValue: "Error" }), {
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success(t("expense_categories.delete_success", { defaultValue: "Categoría eliminada" }))
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
