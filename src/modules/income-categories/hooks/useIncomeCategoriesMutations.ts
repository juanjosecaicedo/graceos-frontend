import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"
import { ApiError } from "@/types/Api"
import type { IncomeCategoryResource, CreateData, UpdateData } from "../types"
import { IncomeCategoriesApi } from "../api-client/income-categories"

export const useIncomeCategoriesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: IncomeCategoryResource }, ApiError, CreateData>({
    mutationFn: (data) => IncomeCategoriesApi.create(data),
    onError: (error) => {
      toast.error(t("income_categories.create_error", { defaultValue: "Error" }), {
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("income_categories.create_success", { defaultValue: "Categoría creada" }), {
        description: newItem.name,
      })
      queryClient.invalidateQueries({ queryKey: ["income-categories"] })
    },
  })

  const update = useMutation<{ data: IncomeCategoryResource }, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }: UpdateData) => IncomeCategoriesApi.update(id, data),
    onError: (error) => {
      toast.error(t("income_categories.update_error", { defaultValue: "Error" }), {
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("income_categories.update_success", { defaultValue: "Categoría actualizada" }), {
        description: newItem.name,
      })
      queryClient.invalidateQueries({ queryKey: ["income-categories"] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => IncomeCategoriesApi.delete(id),
    onError: (error) => {
      toast.error(t("income_categories.delete_error", { defaultValue: "Error" }), {
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success(t("income_categories.delete_success", { defaultValue: "Categoría eliminada" }))
      queryClient.invalidateQueries({ queryKey: ["income-categories"] })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
