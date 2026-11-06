import { inventoriesApi } from "@/modules/inventories/api-client/inventories";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { InventoryResource, InventoriesCollection, CreateData, UpdateData } from "@/modules/inventories/types";
import { inventoryKeys } from "@/modules/inventories/types/inventory-keys";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: [unknown, unknown][]
  tempItem: InventoryResource
}

type UpdateContext = {
  previousItem: unknown
  previousLists: [unknown, unknown][]
  id: string | number
}

type DeleteContext = {
  previousItem: unknown
  previousLists: [unknown, unknown][]
  id: string | number
}

export const useInventoriesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: InventoryResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => inventoriesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: inventoryKeys.all });
      const previousLists = queryClient.getQueriesData<InventoriesCollection>({ queryKey: inventoryKeys.lists() });

      const tempItem: InventoryResource = {
        id: String(Date.now()),
        type: 'inventories',
        attributes: {
          name: newItem.name,
          description: newItem.description ?? '',
          code: newItem.code,
          condition: newItem.condition,
          location: newItem.location,
          quantity: newItem.quantity,
          acquisition_value: String(newItem.acquisition_value),
          acquisition_date: newItem.acquisition_date ?? '',
          expiration_date: newItem.expiration_date ?? null,
          notes: newItem.notes ?? null,
          responsible: newItem.responsible ?? [],
          church_id: newItem.church_id ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      };

      queryClient.setQueriesData<InventoriesCollection>(
        { queryKey: inventoryKeys.lists(), exact: false },
        (oldData) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 }
          };
        }
      );

      return { previousLists, tempItem };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) => {
          queryClient.setQueryData(key as readonly unknown[], data);
        });
      }
      toast.error(t("inventories.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("inventories.messages.create_success"), {
        description: t("inventories.messages.name_desc", { name: newItem.name }),
        position: 'top-right',
      });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    },
  });

  const update = useMutation<{ data: InventoryResource }, ApiError, UpdateData & { id: string | number }, UpdateContext>({
    mutationFn: ({ id, ...data }) => inventoriesApi.update(id, data),
    onMutate: async ({ id, ...data }): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: inventoryKeys.all });

      const previousItem = queryClient.getQueryData<{ data: InventoryResource }>(inventoryKeys.detail(id));
      const previousLists = queryClient.getQueriesData<InventoriesCollection>({ queryKey: inventoryKeys.lists() });

      queryClient.setQueriesData<InventoriesCollection>(
        { queryKey: inventoryKeys.lists(), exact: false },
        (oldData) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: InventoryResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...data,
                      responsible: data.responsible !== undefined
                        ? (data.responsible ?? [])
                        : item.attributes.responsible,
                      acquisition_value: data.acquisition_value !== undefined
                        ? String(data.acquisition_value)
                        : item.attributes.acquisition_value,
                      updated_at: new Date().toISOString(),
                    }
                  }
                : item
            )
          };
        }
      );

      return { previousItem, previousLists, id };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) => {
          queryClient.setQueryData(key as readonly unknown[], data);
        });
      }
      if (context?.previousItem) {
        queryClient.setQueryData(inventoryKeys.detail(context.id), context.previousItem);
      }
      toast.error(t("inventories.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("inventories.messages.update_success"), {
        description: t("inventories.messages.name_desc", { name: newItem.name ?? '' }),
        position: 'top-right',
      });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
    },
  });

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => inventoriesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: inventoryKeys.all });
      const previousLists = queryClient.getQueriesData<InventoriesCollection>({ queryKey: inventoryKeys.lists() });
      const previousItem = queryClient.getQueryData<{ data: InventoryResource }>(inventoryKeys.detail(id));

      queryClient.setQueriesData<InventoriesCollection>(
        { queryKey: inventoryKeys.lists(), exact: false },
        (oldData) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: InventoryResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 }
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) => {
          queryClient.setQueryData(key as readonly unknown[], data);
        });
      }
      if (context?.previousItem) {
        queryClient.setQueryData(inventoryKeys.detail(context.id), context.previousItem);
      }
      toast.error(t("inventories.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: inventoryKeys.detail(id) });
      toast.success(t("inventories.messages.delete_success"), {
        position: 'top-right',
      });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    }
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
