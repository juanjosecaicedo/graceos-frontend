import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { ChurchApi } from "@/modules/churches/api-client/church";
import type { ApiError } from "@/types/Api";
import type { ChurchResource, ChurchesCollection, UpdateData } from "@/modules/churches/types";
import { useTranslation } from "@/context/i18n-context";
import { churchKeys } from "@/modules/churches/types/church-keys";

type UpdateContext = { previousItem: unknown; previousLists: unknown; id: string | number };

export function useUpdateChurchMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<{ data: ChurchResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => ChurchApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: churchKeys.all });
      const previousItem = queryClient.getQueryData<ChurchResource>(churchKeys.detail(id!));
      const previousLists = queryClient.getQueryData<ChurchesCollection>(churchKeys.lists());

      queryClient.setQueriesData({ queryKey: churchKeys.lists(), exact: false }, (old: ChurchesCollection | undefined) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.map((item: ChurchResource) =>
            item.id === String(id) ? { ...item, attributes: { ...item.attributes, ...data, updated_at: new Date().toISOString() } } : item
          ),
        };
      });
      return { previousItem, previousLists, id: id! };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) queryClient.setQueryData(churchKeys.lists(), context.previousLists);
      toast.error(t("churches.messages.update_error"), { position: "top-right", description: error.message });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("churches.messages.update_success"), {
        description: t("churches.messages.name_desc", { name: newItem.name ?? "" }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: churchKeys.all });
    },
  });
}
