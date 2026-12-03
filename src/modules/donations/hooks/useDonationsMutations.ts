import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DonationsApi } from "@/modules/donations/api-client/donations";
import { ApiError } from "@/types/Api";
import { DonationResource } from "@/modules/donations/types/donations";
import { DonationFormData } from "@/modules/donations/validations";
import { toast } from "@/lib/toast";
import { format } from "date-fns";
import { useTranslation } from "@/context/i18n-context";

type UpdatePayload = Partial<DonationFormData> & { id: string | number };

export const useDonationsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: DonationResource }, ApiError, DonationFormData>({
    mutationFn: (formData) =>
      DonationsApi.create({
        amount: formData.amount,
        date: format(formData.date, "yyyy-MM-dd"),
        donor: formData.donor,
        note: formData.note,
        type: formData.type,
        campaign_id: formData.campaignId,
        member_id: formData.memberId,
      }),
    onError: (error) => {
      toast.error(t("donations.messages.donation_create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("donations.messages.donation_create_success"), {
        description: t("donations.messages.donor_desc", {
          donor: newItem.donor || t("donations.messages.anonymous_donor"),
        }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
    },
  });

  const update = useMutation<{ data: DonationResource }, ApiError, UpdatePayload>({
    mutationFn: ({ id, ...formData }) =>
      DonationsApi.update(id, {
        ...(formData.amount !== undefined && { amount: formData.amount }),
        ...(formData.date && { date: format(formData.date, "yyyy-MM-dd") }),
        ...(formData.donor !== undefined && { donor: formData.donor }),
        ...(formData.note !== undefined && { note: formData.note }),
        ...(formData.type && { type: formData.type }),
        ...(formData.campaignId !== undefined && { campaign_id: formData.campaignId }),
        ...(formData.memberId !== undefined && { member_id: formData.memberId }),
      }),
    onError: (error) => {
      toast.error(t("donations.messages.donation_update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("donations.messages.donation_update_success"), {
        description: t("donations.messages.donor_desc", {
          donor: newItem.donor || t("donations.messages.anonymous_donor"),
        }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => DonationsApi.delete(id),
    onError: (error) => {
      toast.error(t("donations.messages.donation_delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["donations", id] });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      toast.success(t("donations.messages.donation_delete_success"), {
        position: "top-right",
      });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
