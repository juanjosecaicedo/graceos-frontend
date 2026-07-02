import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CampaignsApi } from "@/modules/donations/api-client/campaigns";
import { ApiError } from "@/types/Api";
import { CampaignResource, CampaignsCollection } from "@/modules/donations/types/campaigns";
import { CampaignFormData } from "@/modules/donations/validations";
import { toast } from "sonner";
import { format } from "date-fns";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown;
  tempItem: CampaignResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

type UpdatePayload = Partial<CampaignFormData> & { id: string | number };

export const useCampaignsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: CampaignResource }, ApiError, CampaignFormData, CreateContext>({
    mutationFn: (formData) =>
      CampaignsApi.create({
        name: formData.name,
        description: formData.description,
        goal: formData.goal,
        start_date: format(formData.startDate, "yyyy-MM-dd"),
        end_date: format(formData.endDate, "yyyy-MM-dd"),
        category_id: formData.categoryId,
        church_id: formData.churchId,
      }),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["campaigns"] });
      const previousLists = queryClient.getQueryData<CampaignsCollection>(["campaigns", "index"]);

      const tempItem: CampaignResource = {
        id: String(Date.now()),
        type: "campaigns",
        attributes: {
          name: newItem.name,
          description: newItem.description,
          goal: String(newItem.goal),
          start_date: format(newItem.startDate, "yyyy-MM-dd"),
          end_date: format(newItem.endDate, "yyyy-MM-dd"),
          category_id: newItem.categoryId,
          church_id: newItem.churchId ?? 0,
          progress: "0",
          donors: 0,
          collected: "0",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["campaigns", "index"], exact: false },
        (oldData: CampaignsCollection | undefined) => {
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
        queryClient.setQueryData(["campaigns", "index"], context.previousLists);
      }
      toast.error(t("donations.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("donations.messages.create_success"), {
        description: t("donations.messages.name_desc", { name: newItem.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });

  const update = useMutation<{ data: CampaignResource }, ApiError, UpdatePayload, UpdateContext>({
    mutationFn: ({ id, ...formData }) =>
      CampaignsApi.update(id, {
        ...(formData.name && { name: formData.name }),
        ...(formData.description !== undefined && { description: formData.description }),
        ...(formData.goal !== undefined && { goal: formData.goal }),
        ...(formData.startDate && { start_date: format(formData.startDate, "yyyy-MM-dd") }),
        ...(formData.endDate && { end_date: format(formData.endDate, "yyyy-MM-dd") }),
        ...(formData.categoryId !== undefined && { category_id: formData.categoryId }),
        ...(formData.churchId !== undefined && { church_id: formData.churchId }),
      }),
    onMutate: async ({ id, ...formData }): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["campaigns"] });

      const previousItem = queryClient.getQueryData<CampaignResource>(["campaigns", id]);
      const previousLists = queryClient.getQueryData<CampaignsCollection>(["campaigns", "index"]);

      queryClient.setQueriesData(
        { queryKey: ["campaigns", "index"], exact: false },
        (oldData: CampaignsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: CampaignResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...(formData.name && { name: formData.name }),
                      ...(formData.description !== undefined && { description: formData.description }),
                      ...(formData.goal !== undefined && { goal: String(formData.goal) }),
                      ...(formData.startDate && { start_date: format(formData.startDate, "yyyy-MM-dd") }),
                      ...(formData.endDate && { end_date: format(formData.endDate, "yyyy-MM-dd") }),
                      ...(formData.categoryId !== undefined && { category_id: formData.categoryId }),
                      ...(formData.churchId !== undefined && { church_id: formData.churchId ?? 0 }),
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
        queryClient.setQueryData(["campaigns", "index"], context.previousLists);
      }
      toast.error(t("donations.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("donations.messages.update_success"), {
        description: t("donations.messages.name_desc", { name: newItem.name ?? "" }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id) => CampaignsApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["campaigns"] });
      const previousLists = queryClient.getQueryData<CampaignsCollection>(["campaigns", "index"]);
      const previousItem = queryClient.getQueryData<CampaignResource>(["campaigns", id]);

      queryClient.setQueriesData(
        { queryKey: ["campaigns", "index"], exact: false },
        (oldData: CampaignsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: CampaignResource) => item.id !== String(id)
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["campaigns", "index"], context.previousLists);
      }
      toast.error(t("donations.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["campaigns", id] });
      toast.success(t("donations.messages.delete_success"), {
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
