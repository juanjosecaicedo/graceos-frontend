import { districtsApi } from "@/modules/districts/api-client/districts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { DistrictResource, DistrictsCollection } from "@/modules/districts/types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

type DeleteContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

export function useDeleteDistrictMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => districtsApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["districts"] });
      const previousLists = queryClient.getQueryData<DistrictsCollection>(["districts", "index"]);
      const previousItem = queryClient.getQueryData<DistrictResource>(["districts", id]);

      queryClient.setQueriesData(
        { queryKey: ["districts", "index"], exact: false },
        (oldData: DistrictsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: DistrictResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        },
      );
      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["districts", "index"], context.previousLists);
      }
      toast.error(t("districts.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["districts", id] });
      toast.success(t("districts.messages.delete_success"), { position: "top-right" });
    },
  });
}
