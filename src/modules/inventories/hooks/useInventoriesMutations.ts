import { inventoriesApi } from "@/modules/inventories/api-client/inventories";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { InventoryResource, CreateData, UpdateData, inventoryKeys } from "@/modules/inventories/types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useInventoriesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: InventoryResource }, ApiError, CreateData>({
    mutationFn: (data) => inventoriesApi.create(data),
    onError: (err) => {
      toast.error(t("inventories.messages.create_error"), { position: "top-right", description: err.message });
    },
    onSuccess: (_data, item) => {
      toast.success(t("inventories.messages.create_success"), {
        description: t("inventories.messages.name_desc", { name: item.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    },
  });

  const update = useMutation<{ data: InventoryResource }, ApiError, UpdateData & { id: string | number }>({
    mutationFn: ({ id, ...data }) => inventoriesApi.update(id, data),
    onError: (err) => {
      toast.error(t("inventories.messages.update_error"), { position: "top-right", description: err.message });
    },
    onSuccess: (_data, item) => {
      toast.success(t("inventories.messages.update_success"), {
        description: item.name ? t("inventories.messages.name_desc", { name: item.name }) : undefined,
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => inventoriesApi.delete(id),
    onError: (err) => {
      toast.error(t("inventories.messages.delete_error"), { position: "top-right", description: err.message });
    },
    onSuccess: () => {
      toast.success(t("inventories.messages.delete_success"), { position: "top-right" });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    },
  });

  return { create, update, destroy, isLoading: create.isPending || update.isPending || destroy.isPending };
};
