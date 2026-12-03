import { districtsApi } from "@/modules/districts/api-client/districts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { DistrictResource, DistrictsCollection, UpdateData } from "@/modules/districts/types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

export function useUpdateDistrictMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<{ data: DistrictResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => districtsApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["districts"] });
      const previousItem = queryClient.getQueryData<DistrictResource>(["districts", id]);
      const previousLists = queryClient.getQueryData<DistrictsCollection>(["districts", "index"]);

      queryClient.setQueriesData(
        { queryKey: ["districts", "index"], exact: false },
        (oldData: DistrictsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: DistrictResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...data,
                      updated_at: new Date().toISOString(),
                    },
                  }
                : item,
            ),
          };
        },
      );
      return { previousItem, previousLists, id: id! };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["districts", "index"], context.previousLists);
      }
      toast.error(t("districts.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("districts.messages.update_success"), {
        description: t("districts.messages.name_desc", { name: newItem.name ?? "" }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["districts"] });
    },
  });
}
