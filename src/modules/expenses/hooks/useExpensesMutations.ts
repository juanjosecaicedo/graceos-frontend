import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExpensesApi } from "@/modules/expenses/api-client/expenses";
import { ApiError } from "@/types/Api";
import {
  ExpenseResource,
  ExpensesCollection,
} from "@/modules/expenses/types/expenses";
import { ExpenseFormData } from "@/modules/expenses/validations";
import { toast } from "sonner";
import { format } from "date-fns";

type CreateContext = {
  previousLists: unknown;
  tempItem: ExpenseResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

type UpdatePayload = Partial<ExpenseFormData> & { id: string | number };

export const useExpensesMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<{ data: ExpenseResource }, ApiError, ExpenseFormData, CreateContext>({
    mutationFn: (formData) =>
      ExpensesApi.create({
        name: formData.name,
        amount: formData.amount,
        date: format(formData.date, "yyyy-MM-dd"),
        category_id: formData.categoryId,
        church_id: formData.churchId,
      }),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["expenses"] });
      const previousLists = queryClient.getQueryData<ExpensesCollection>(["expenses", "index"]);

      const tempItem: ExpenseResource = {
        id: String(Date.now()),
        type: "expenses",
        attributes: {
          name: newItem.name,
          amount: String(newItem.amount),
          date: format(newItem.date, "yyyy-MM-dd"),
          category_id: newItem.categoryId,
          church_id: newItem.churchId,
          provider_expense_id: null,
          church: { data: { name: "", address: "" } },
          category: { data: { name: "", color: "#ccc" } },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["expenses", "index"], exact: false },
        (oldData: any) => {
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
        queryClient.setQueryData(["expenses", "index"], context.previousLists);
      }
      toast.error("Error al crear el gasto", {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success("Gasto creado correctamente", {
        description: `Nombre: ${newItem.name}`,
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });

  const update = useMutation<{ data: ExpenseResource }, ApiError, UpdatePayload, UpdateContext>({
    mutationFn: ({ id, ...formData }) =>
      ExpensesApi.update(id, {
        ...(formData.name && { name: formData.name }),
        ...(formData.amount !== undefined && { amount: formData.amount }),
        ...(formData.date && { date: format(formData.date, "yyyy-MM-dd") }),
        ...(formData.categoryId !== undefined && { category_id: formData.categoryId }),
        ...(formData.churchId !== undefined && { church_id: formData.churchId }),
      }),
    onMutate: async ({ id, ...formData }): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["expenses"] });

      const previousItem = queryClient.getQueryData<ExpenseResource>(["expenses", id]);
      const previousLists = queryClient.getQueryData<ExpensesCollection>(["expenses", "index"]);

      queryClient.setQueriesData(
        { queryKey: ["expenses", "index"], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: ExpenseResource) =>
              item.id === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...(formData.name && { name: formData.name }),
                      ...(formData.amount !== undefined && { amount: String(formData.amount) }),
                      ...(formData.date && { date: format(formData.date, "yyyy-MM-dd") }),
                      ...(formData.categoryId !== undefined && { category_id: formData.categoryId }),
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
        queryClient.setQueryData(["expenses", "index"], context.previousLists);
      }
      toast.error("Error al actualizar el gasto", {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success("Gasto actualizado correctamente", {
        description: `Nombre: ${newItem.name ?? ""}`,
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number, DeleteContext>({
    mutationFn: (id) => ExpensesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["expenses"] });
      const previousLists = queryClient.getQueryData<ExpensesCollection>(["expenses", "index"]);
      const previousItem = queryClient.getQueryData<ExpenseResource>(["expenses", id]);

      queryClient.setQueriesData(
        { queryKey: ["expenses", "index"], exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: ExpenseResource) => item.id !== String(id)
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        }
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["expenses", "index"], context.previousLists);
      }
      toast.error("Error al eliminar el gasto", {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["expenses", id] });
      toast.success("Gasto eliminado correctamente", {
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
