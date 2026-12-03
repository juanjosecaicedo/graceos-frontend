import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"
import { ApiError } from "@/types/Api"
import type { DonationCategoryResource, CreateData, UpdateData } from "../types"
import { DonationCategoriesApi } from "../api-client/donation-categories"

export const useDonationCategoriesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: DonationCategoryResource }, ApiError, CreateData>({
    mutationFn: (data) => DonationCategoriesApi.create(data),
    onError: (error) => {
      toast.error(t("common.error"), { description: error.message })
    },
    onSuccess: () => {
      toast.success(t("donation_categories.create_success"))
      queryClient.invalidateQueries({ queryKey: ["donation-categories"] })
    },
  })

  const update = useMutation<{ data: DonationCategoryResource }, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }: UpdateData) => DonationCategoriesApi.update(id, data),
    onError: (error) => {
      toast.error(t("common.error"), { description: error.message })
    },
    onSuccess: () => {
      toast.success(t("donation_categories.update_success"))
      queryClient.invalidateQueries({ queryKey: ["donation-categories"] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => DonationCategoriesApi.delete(id),
    onError: (error) => {
      toast.error(t("common.error"), { description: error.message })
    },
    onSuccess: () => {
      toast.success(t("donation_categories.delete_success"))
      queryClient.invalidateQueries({ queryKey: ["donation-categories"] })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
