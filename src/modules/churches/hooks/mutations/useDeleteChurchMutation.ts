import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { ChurchApi } from "@/modules/churches/api-client/church";
import type { ApiError } from "@/types/Api";
import type { ChurchResource, ChurchesCollection } from "@/modules/churches/types";
import { useTranslation } from "@/context/i18n-context";
import { churchKeys } from "@/modules/churches/types/church-keys";

type DeleteContext = { previousItem: unknown; previousLists: unknown; id: string | number };

export function useDeleteChurchMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => ChurchApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: churchKeys.all });
      const previousLists = queryClient.getQueryData<ChurchesCollection>(churchKeys.lists());
      const previousItem = queryClient.getQueryData<ChurchResource>(churchKeys.detail(id));

      queryClient.setQueriesData({ queryKey: churchKeys.lists(), exact: false }, (old: ChurchesCollection | undefined) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.filter((item: ChurchResource) => item.id !== String(id)),
          meta: { ...old.meta, total: (old.meta?.total ?? 1) - 1 },
        };
      });
      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) queryClient.setQueryData(churchKeys.lists(), context.previousLists);
      const reasons = (error.details as { reasons?: string[] } | undefined)?.reasons;
      const description = Array.isArray(reasons) && reasons.length > 0 ? reasons.join(" • ") : error.message;
      toast.error(t("churches.messages.delete_error"), { position: "top-right", description });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: churchKeys.detail(id) });
      toast.success(t("churches.messages.delete_success"), { position: "top-right" });
    },
  });
}
