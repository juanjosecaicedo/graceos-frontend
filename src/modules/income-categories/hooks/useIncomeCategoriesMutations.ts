import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import {
  IncomeCategoriesCollection,
  IncomeCategoryResource,
  CreateData,
  UpdateData,
} from "../types";
import { IncomeCategoriesApi } from "../api-client/income-categories";

type CreateContext = {
  previousLists: unknown;
  tempItem: IncomeCategoryResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

export const useIncomeCategoriesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: IncomeCategoryResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => IncomeCategoriesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["income-categories"] });
      const previousLists = queryClient.getQueryData<IncomeCategoriesCollection>([
        "income-categories",
        "index",
      ]);

      const tempItem: IncomeCategoryResource = {
        id: String(Date.now()),
        type: "income_categories",
        attributes: {
          name: newItem.name,
          description: newItem.description ?? "",
          color: newItem.color,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["income-categories", "index"], exact: false },
        (oldData: IncomeCategoriesCollection | undefined) => {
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
        queryClient.setQueryData(["income-categories", "index"], context.previousLists);
      }
      toast.error(t("income-categories.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("income-categories.messages.create_success"), {
        description: t("income-categories.messages.name_desc", { name: newItem.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["income-categories"] });
    },
  });

  const update = useMutation<{ data: IncomeCategoryResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => IncomeCategoriesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["income-categories"] });

      const previousItem = queryClient.getQueryData<IncomeCategoryResource>([
        "income-categories",
        id,
      ]);
      const previousLists = queryClient.getQueryData<IncomeCategoriesCollection>([
        "income-categories",
        "index",
      ]);

      queryClient.setQueriesData(
        { queryKey: ["income-categories", "index"], exact: false },
        (oldData: IncomeCategoriesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: IncomeCategoryResource) =>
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
        queryClient.setQueryData(["income-categories", "index"], context.previousLists);
      }
      toast.error(t("income-categories.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("income-categories.messages.update_success"), {
        description: t("income-categories.messages.name_desc", { name: newItem.name ?? "" }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["income-categories"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id) => IncomeCategoriesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["income-categories"] });
      const previousLists = queryClient.getQueryData<IncomeCategoriesCollection>([
        "income-categories",
        "index",
      ]);
      const previousItem = queryClient.getQueryData<IncomeCategoryResource>([
        "income-categories",
        id,
      ]);

      queryClient.setQueriesData(
        { queryKey: ["income-categories", "index"], exact: false },
        (oldData: IncomeCategoriesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: IncomeCategoryResource) => item.id !== String(id)
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["income-categories", "index"], context.previousLists);
      }
      toast.error(t("income-categories.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["income-categories", id] });
      toast.success(t("income-categories.messages.delete_success"), {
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
