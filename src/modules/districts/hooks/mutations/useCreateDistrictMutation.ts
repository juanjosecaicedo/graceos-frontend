import { districtsApi } from "@/modules/districts/api-client/districts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { DistrictResource, DistrictsCollection, CreateData } from "@/modules/districts/types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown;
  tempItem: DistrictResource;
};

export function useCreateDistrictMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<{ data: DistrictResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => districtsApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["districts"] });
      const previousLists = queryClient.getQueryData<DistrictsCollection>(["districts", "index"]);
      const tempItem: DistrictResource = {
        id: String(Date.now()),
        type: "districts",
        attributes: {
          ...newItem,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["districts", "index"], exact: false },
        (oldData: DistrictsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 },
          };
        },
      );
      return { previousLists, tempItem };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["districts", "index"], context.previousLists);
      }
      toast.error(t("districts.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("districts.messages.create_success"), {
        description: t("districts.messages.name_desc", { name: newItem.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["districts"] });
    },
  });
}
