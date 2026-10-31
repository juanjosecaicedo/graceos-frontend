import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DonationsApi } from "@/modules/donations/api-client/donations";
import { ApiError } from "@/types/Api";
import { DonationResource, DonationsCollection } from "@/modules/donations/types/donations";
import { DonationFormData } from "@/modules/donations/validations";
import { toast } from "sonner";
import { format } from "date-fns";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown;
  tempItem: DonationResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

type UpdatePayload = Partial<DonationFormData> & { id: string | number };

export const useDonationsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: DonationResource }, ApiError, DonationFormData, CreateContext>({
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
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["donations"] });
      const previousLists = queryClient.getQueryData<DonationsCollection>(["donations", "index"]);

      const tempItem: DonationResource = {
        id: String(Date.now()),
        type: "donations",
        attributes: {
          amount: String(newItem.amount),
          date: format(newItem.date, "yyyy-MM-dd"),
          donor: newItem.donor ?? "",
          note: newItem.note ?? "",
          type: newItem.type,
          campaign_id: newItem.campaignId,
          member_id: newItem.memberId ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["donations", "index"], exact: false },
        (oldData: DonationsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 },
          };
        }
      );

      return { previousLists, tempItem };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["donations", "index"], context.previousLists);
      }
      toast.error(t("donations.messages.donation_create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("donations.messages.donation_create_success"), {
        description: t("donations.messages.donor_desc", { donor: newItem.donor || t("donations.messages.anonymous_donor") }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
    },
  });

  const update = useMutation<{ data: DonationResource }, ApiError, UpdatePayload, UpdateContext>({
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
    onMutate: async ({ id, ...formData }): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["donations"] });

      const previousItem = queryClient.getQueryData<DonationResource>(["donations", id]);
      const previousLists = queryClient.getQueryData<DonationsCollection>(["donations", "index"]);

      queryClient.setQueriesData(
        { queryKey: ["donations", "index"], exact: false },
        (oldData: DonationsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: DonationResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...(formData.amount !== undefined && { amount: String(formData.amount) }),
                      ...(formData.date && { date: format(formData.date, "yyyy-MM-dd") }),
                      ...(formData.donor !== undefined && { donor: formData.donor }),
                      ...(formData.note !== undefined && { note: formData.note }),
                      ...(formData.type && { type: formData.type }),
                      ...(formData.campaignId !== undefined && { campaign_id: formData.campaignId }),
                      ...(formData.memberId !== undefined && { member_id: formData.memberId }),
                      updated_at: new Date().toISOString(),
                    },
                  }
                : item
            ),
          };
        }
      );

      return { previousItem, previousLists, id: id! };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["donations", "index"], context.previousLists);
      }
      toast.error(t("donations.messages.donation_update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("donations.messages.donation_update_success"), {
        description: t("donations.messages.donor_desc", { donor: newItem.donor || t("donations.messages.anonymous_donor") }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["donations"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id) => DonationsApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["donations"] });
      const previousLists = queryClient.getQueryData<DonationsCollection>(["donations", "index"]);
      const previousItem = queryClient.getQueryData<DonationResource>(["donations", id]);

      queryClient.setQueriesData(
        { queryKey: ["donations", "index"], exact: false },
        (oldData: DonationsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: DonationResource) => item.id !== String(id)
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["donations", "index"], context.previousLists);
      }
      toast.error(t("donations.messages.donation_delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["donations", id] });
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
