import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/types/Api";
import {
  DonationCategoriesCollection,
  DonationCategoryResource,
  CreateData,
  UpdateData,
} from "../types";
import { DonationCategoriesApi } from "../api-client/donation-categories";

type CreateContext = {
  previousLists: unknown;
  tempItem: DonationCategoryResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

export const useDonationCategoriesMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: DonationCategoryResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => DonationCategoriesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["donation-categories"] });
      const previousLists = queryClient.getQueryData<DonationCategoriesCollection>([
        "donation-categories",
        "index",
      ]);

      const tempItem: DonationCategoryResource = {
        id: String(Date.now()),
        type: "donation_categories",
        attributes: {
          name: newItem.name,
          description: newItem.description ?? "",
          color: newItem.color,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["donation-categories", "index"], exact: false },
        (oldData: DonationCategoriesCollection | undefined) => {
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
        queryClient.setQueryData(["donation-categories", "index"], context.previousLists);
      }
      toast.error("Error al crear la categoría", {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success("Categoría creada correctamente", {
        description: `Nombre: ${newItem.name}`,
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["donation-categories"] });
    },
  });

  const update = useMutation<{ data: DonationCategoryResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => DonationCategoriesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["donation-categories"] });

      const previousItem = queryClient.getQueryData<DonationCategoryResource>([
        "donation-categories",
        id,
      ]);
      const previousLists = queryClient.getQueryData<DonationCategoriesCollection>([
        "donation-categories",
        "index",
      ]);

      queryClient.setQueriesData(
        { queryKey: ["donation-categories", "index"], exact: false },
        (oldData: DonationCategoriesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: DonationCategoryResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...data,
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
        queryClient.setQueryData(["donation-categories", "index"], context.previousLists);
      }
      toast.error("Error al actualizar la categoría", {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success("Categoría actualizada correctamente", {
        description: `Nombre: ${newItem.name ?? ""}`,
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["donation-categories"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id) => DonationCategoriesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["donation-categories"] });
      const previousLists = queryClient.getQueryData<DonationCategoriesCollection>([
        "donation-categories",
        "index",
      ]);
      const previousItem = queryClient.getQueryData<DonationCategoryResource>([
        "donation-categories",
        id,
      ]);

      queryClient.setQueriesData(
        { queryKey: ["donation-categories", "index"], exact: false },
        (oldData: DonationCategoriesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: DonationCategoryResource) => item.id !== String(id)
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["donation-categories", "index"], context.previousLists);
      }
      toast.error("Error al eliminar la categoría", {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["donation-categories", id] });
      toast.success("Categoría eliminada correctamente", {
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
