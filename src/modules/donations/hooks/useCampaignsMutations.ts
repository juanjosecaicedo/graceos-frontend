import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CampaignsApi } from "@/modules/donations/api-client/campaigns"
import { ApiError } from "@/types/Api"
import type { CampaignResource } from "@/modules/donations/types/campaigns"
import type { CampaignFormData } from "@/modules/donations/validations"
import { toast } from "@/lib/toast"
import { format } from "date-fns"
import { useTranslation } from "@/context/i18n-context"

type UpdatePayload = Partial<CampaignFormData> & { id: string | number }

export const useCampaignsMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: CampaignResource }, ApiError, CampaignFormData>({
    mutationFn: (f) =>
      CampaignsApi.create({
        name: f.name,
        description: f.description,
        goal: f.goal,
        start_date: format(f.startDate, "yyyy-MM-dd"),
        end_date: format(f.endDate, "yyyy-MM-dd"),
        category_id: f.categoryId,
        church_id: f.churchId,
      }),
    onError: (err) => toast.error(t("donations.campaigns.messages.create_error"), { description: err.message }),
    onSuccess: (_data, f) => {
      toast.success(t("donations.campaigns.messages.create_success"), {
        description: t("donations.campaigns.messages.name_desc", { name: f.name }),
      })
      queryClient.invalidateQueries({ queryKey: ["campaigns"] })
    },
  })

  const update = useMutation<{ data: CampaignResource }, ApiError, UpdatePayload>({
    mutationFn: ({ id, ...f }) =>
      CampaignsApi.update(id, {
        ...(f.name && { name: f.name }),
        ...(f.description !== undefined && { description: f.description }),
        ...(f.goal !== undefined && { goal: f.goal }),
        ...(f.startDate && { start_date: format(f.startDate, "yyyy-MM-dd") }),
        ...(f.endDate && { end_date: format(f.endDate, "yyyy-MM-dd") }),
        ...(f.categoryId !== undefined && { category_id: f.categoryId }),
        ...(f.churchId !== undefined && { church_id: f.churchId }),
      }),
    onError: (err) => toast.error(t("donations.campaigns.messages.update_error"), { description: err.message }),
    onSuccess: (_data, f) => {
      toast.success(t("donations.campaigns.messages.update_success"), {
        description: t("donations.campaigns.messages.name_desc", { name: f.name ?? "" }),
      })
      queryClient.invalidateQueries({ queryKey: ["campaigns"] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => CampaignsApi.delete(id),
    onError: (err) => toast.error(t("donations.campaigns.messages.delete_error"), { description: err.message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] })
      toast.success(t("donations.campaigns.messages.delete_success"))
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
