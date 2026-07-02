import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/types/Api";
import {
  ExpenseCategoriesCollection,
  ExpenseCategoryResource,
  CreateData,
  UpdateData,
} from "../types";
import { ExpenseCategoriesApi } from "../api-client/expense-categories";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown;
  tempItem: ExpenseCategoryResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

export const useExpenseCategoriesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: ExpenseCategoryResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => ExpenseCategoriesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["expense-categories"] });
      const previousLists = queryClient.getQueryData<ExpenseCategoriesCollection>([
        "expense-categories",
        "index",
      ]);

      const tempItem: ExpenseCategoryResource = {
        id: String(Date.now()),
        type: "expense_categories",
        attributes: {
          name: newItem.name,
          description: newItem.description ?? "",
          color: newItem.color,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["expense-categories", "index"], exact: false },
        (oldData: ExpenseCategoriesCollection | undefined) => {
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
        queryClient.setQueryData(["expense-categories", "index"], context.previousLists);
      }
      toast.error(t("expense-categories.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("expense-categories.messages.create_success"), {
        description: t("expense-categories.messages.name_desc", { name: newItem.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] });
    },
  });

  const update = useMutation<{ data: ExpenseCategoryResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => ExpenseCategoriesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["expense-categories"] });

      const previousItem = queryClient.getQueryData<ExpenseCategoryResource>([
        "expense-categories",
        id,
      ]);
      const previousLists = queryClient.getQueryData<ExpenseCategoriesCollection>([
        "expense-categories",
        "index",
      ]);

      queryClient.setQueriesData(
        { queryKey: ["expense-categories", "index"], exact: false },
        (oldData: ExpenseCategoriesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: ExpenseCategoryResource) =>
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
        queryClient.setQueryData(["expense-categories", "index"], context.previousLists);
      }
      toast.error(t("expense-categories.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("expense-categories.messages.update_success"), {
        description: t("expense-categories.messages.name_desc", { name: newItem.name ?? "" }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id) => ExpenseCategoriesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["expense-categories"] });
      const previousLists = queryClient.getQueryData<ExpenseCategoriesCollection>([
        "expense-categories",
        "index",
      ]);
      const previousItem = queryClient.getQueryData<ExpenseCategoryResource>([
        "expense-categories",
        id,
      ]);

      queryClient.setQueriesData(
        { queryKey: ["expense-categories", "index"], exact: false },
        (oldData: ExpenseCategoriesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: ExpenseCategoryResource) => item.id !== String(id)
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["expense-categories", "index"], context.previousLists);
      }
      toast.error(t("expense-categories.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["expense-categories", id] });
      toast.success(t("expense-categories.messages.delete_success"), {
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
