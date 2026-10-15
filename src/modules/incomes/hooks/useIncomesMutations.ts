import { useMutation, useQueryClient } from "@tanstack/react-query";
import { IncomesApi } from "@/modules/incomes/api-client/incomes";
import { ApiError } from "@/types/Api";
import {
  IncomesCollection,
  IncomeResource,
  CreateBulkData,
} from "@/modules/incomes/types/incomes";
import { IncomeFormData, IncomeMultipleFormData } from "@/modules/incomes/validations";
import { toast } from "sonner";
import { format } from "date-fns";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown;
  tempItem: IncomeResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

type CreateMultipleContext = {
  previousLists: unknown;
};

type UpdatePayload = Partial<IncomeFormData> & { id: string | number };

export const useIncomesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: IncomeResource }, ApiError, IncomeFormData, CreateContext>({
    mutationFn: (formData) =>
      IncomesApi.create({
        name: formData.name,
        amount: formData.amount,
        donor: formData.donor,
        date: format(new Date(formData.date), "yyyy-MM-dd"),
        category_id: formData.categoryId,
        member_id: formData.memberId,
        church_id: formData.churchId,
      }),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["incomes"] });
      const previousLists = queryClient.getQueryData<IncomesCollection>(["incomes", "index"]);

      const tempItem: IncomeResource = {
        id: String(Date.now()),
        type: "incomes",
        attributes: {
          name: newItem.name,
          amount: String(newItem.amount),
          donor: newItem.donor ?? null,
          date: format(new Date(newItem.date), "yyyy-MM-dd"),
          category_id: newItem.categoryId,
          member_id: newItem.memberId ?? null,
          memeber: null,
          category: { data: { id: String(newItem.categoryId), type: "income_categories", attributes: { name: "", description: "", color: "#ccc", created_at: "", updated_at: "" } } },
          church_id: newItem.churchId,
          church: { data: { name: "", address: "" } },
          status: "draft",
          provider_income_id: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["incomes", "index"], exact: false },
        (oldData: IncomesCollection | undefined) => {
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
        queryClient.setQueryData(["incomes", "index"], context.previousLists);
      }
      toast.error(t("incomes.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("incomes.messages.create_success"), {
        description: t("incomes.messages.name_desc", { name: newItem.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["incomes"] });
    },
  });

  const createMultiple = useMutation<
    { data: IncomeResource[] },
    ApiError,
    IncomeMultipleFormData,
    CreateMultipleContext
  >({
    mutationFn: (formData) => {
      const payload: CreateBulkData = {
        name: formData.name,
        church_id: formData.churchId,
        category_id: formData.categoryId,
        incomes: formData.incomes.map((income) => ({
          donor: income.donor,
          member_id: income.memberId,
          amount: income.amount,
          date: format(new Date(income.date), "yyyy-MM-dd"),
        })),
      };
      return IncomesApi.createBulk(payload);
    },
    onMutate: async (): Promise<CreateMultipleContext> => {
      await queryClient.cancelQueries({ queryKey: ["incomes"] });
      const previousLists = queryClient.getQueryData<IncomesCollection>(["incomes", "index"]);
      return { previousLists };
    },
    onError: (error, _newData, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["incomes", "index"], context.previousLists);
      }
      toast.error(t("incomes.messages.bulk_create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (data) => {
      toast.success(t("incomes.messages.bulk_create_success"), {
        description: t("incomes.messages.bulk_create_success_desc", { count: data.data.length }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["incomes"] });
    },
  });

  const update = useMutation<{ data: IncomeResource }, ApiError, UpdatePayload, UpdateContext>({
    mutationFn: ({ id, ...formData }) =>
      IncomesApi.update(id, {
        ...(formData.name && { name: formData.name }),
        ...(formData.amount !== undefined && { amount: formData.amount }),
        ...(formData.donor !== undefined && { donor: formData.donor }),
        ...(formData.date && { date: format(new Date(formData.date), "yyyy-MM-dd") }),
        ...(formData.categoryId !== undefined && { category_id: formData.categoryId }),
        ...(formData.memberId !== undefined && { member_id: formData.memberId }),
        ...(formData.churchId !== undefined && { church_id: formData.churchId }),
      }),
    onMutate: async ({ id, ...formData }): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["incomes"] });

      const previousItem = queryClient.getQueryData<IncomeResource>(["incomes", id]);
      const previousLists = queryClient.getQueryData<IncomesCollection>(["incomes", "index"]);

      queryClient.setQueriesData(
        { queryKey: ["incomes", "index"], exact: false },
        (oldData: IncomesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: IncomeResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...(formData.name && { name: formData.name }),
                      ...(formData.amount !== undefined && { amount: String(formData.amount) }),
                      ...(formData.donor !== undefined && { donor: formData.donor ?? null }),
                      ...(formData.date && { date: format(new Date(formData.date), "yyyy-MM-dd") }),
                      ...(formData.categoryId !== undefined && { category_id: formData.categoryId }),
                      ...(formData.memberId !== undefined && { member_id: formData.memberId ?? null }),
                      ...(formData.churchId !== undefined && { church_id: formData.churchId }),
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
        queryClient.setQueryData(["incomes", "index"], context.previousLists);
      }
      toast.error(t("incomes.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("incomes.messages.update_success"), {
        description: t("incomes.messages.name_desc", { name: newItem.name ?? "" }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["incomes"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id) => IncomesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["incomes"] });
      const previousLists = queryClient.getQueryData<IncomesCollection>(["incomes", "index"]);
      const previousItem = queryClient.getQueryData<IncomeResource>(["incomes", id]);

      queryClient.setQueriesData(
        { queryKey: ["incomes", "index"], exact: false },
        (oldData: IncomesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: IncomeResource) => item.id !== String(id)
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["incomes", "index"], context.previousLists);
      }
      toast.error(t("incomes.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["incomes", id] });
      toast.success(t("incomes.messages.delete_success"), {
        position: "top-right",
      });
    },
  });

  return {
    create,
    createMultiple,
    update,
    destroy,
    isLoading:
      create.isPending ||
      update.isPending ||
      destroy.isPending ||
      createMultiple.isPending,
  };
};
