import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { ChurchApi } from "@/modules/churches/api-client/church";
import type { ApiError } from "@/types/Api";
import type { ChurchResource, ChurchesCollection, CreateData } from "@/modules/churches/types";
import { useTranslation } from "@/context/i18n-context";
import { churchKeys } from "@/modules/churches/types/church-keys";

type CreateContext = { previousLists: unknown; tempItem: ChurchResource };

export function useCreateChurchMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<{ data: ChurchResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => ChurchApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: churchKeys.all });
      const previousLists = queryClient.getQueryData<ChurchesCollection>(churchKeys.lists());
      const tempItem: ChurchResource = {
        id: String(Date.now()),
        type: "churches",
        attributes: {
          ...newItem,
          city: newItem.city ?? "", address: newItem.address ?? "", state: newItem.state ?? "",
          email: newItem.email ?? null, foundation_date: newItem.foundation_date ?? null,
          latitude: newItem.latitude ?? null, longitude: newItem.longitude ?? null,
          color: newItem.color ?? null, district_id: newItem.district_id ?? null,
          parent_id: newItem.parent_id ?? null,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        } as ChurchResource["attributes"],
      };

      queryClient.setQueriesData({ queryKey: churchKeys.lists(), exact: false }, (old: ChurchesCollection | undefined) => {
        if (!old?.data) return old;
        return { ...old, data: [tempItem, ...old.data], meta: { ...old.meta, total: (old.meta?.total ?? 0) + 1 } };
      });
      return { previousLists, tempItem };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) queryClient.setQueryData(churchKeys.lists(), context.previousLists);
      toast.error(t("churches.messages.create_error"), { position: "top-right", description: error.message });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("churches.messages.create_success"), {
        description: t("churches.messages.name_desc", { name: newItem.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: churchKeys.all });
    },
  });
}
