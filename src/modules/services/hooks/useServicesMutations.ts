import { servicesApi } from "@/modules/services/api-client/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import {
  ServiceResource,
  ServicesCollection,
  CreateData,
  UpdateData,
} from "@/modules/services/types";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown;
  tempItem: ServiceResource;
};

type UpdateContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

type DeleteContext = UpdateContext;

export const useServicesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<
    { data: ServiceResource },
    ApiError,
    CreateData,
    CreateContext
  >({
    mutationFn: (data) => servicesApi.create(data),
    onMutate: async (newItem): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["services"] });
      const previousLists = queryClient.getQueryData<ServicesCollection>([
        "services",
        "index",
      ]);
      const tempItem: ServiceResource = {
        id: String(Date.now()),
        type: "services",
        attributes: {
          ...newItem,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };

      queryClient.setQueriesData(
        { queryKey: ["services", "index"], exact: false },
        (oldData: ServicesCollection | undefined) => {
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
        queryClient.setQueryData(["services", "index"], context.previousLists);
      }
      toast.error(t("services.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("services.messages.create_success"), {
        description: t("services.messages.name_desc", { name: newItem.name }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
  });

  const update = useMutation<
    { data: ServiceResource },
    ApiError,
    UpdateData,
    UpdateContext
  >({
    mutationFn: ({ id, ...data }: UpdateData) => servicesApi.update(id, data),
    onMutate: async ({ id, ...data }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["services"] });

      const previousItem = queryClient.getQueryData<ServiceResource>([
        "services",
        id,
      ]);
      const previousLists = queryClient.getQueryData<ServicesCollection>([
        "services",
        "index",
      ]);

      queryClient.setQueriesData(
        { queryKey: ["services", "index"], exact: false },
        (oldData: ServicesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: ServiceResource) =>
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
        queryClient.setQueryData(["services", "index"], context.previousLists);
      }
      toast.error(t("services.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("services.messages.update_success"), {
        description: t("services.messages.name_desc", {
          name: newItem.name ?? "",
        }),
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
  });

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => servicesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["services"] });
      const previousLists = queryClient.getQueryData<ServicesCollection>([
        "services",
        "index",
      ]);
      const previousItem = queryClient.getQueryData<ServiceResource>([
        "services",
        id,
      ]);

      queryClient.setQueriesData(
        { queryKey: ["services", "index"], exact: false },
        (oldData: ServicesCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter(
              (item: ServiceResource) => item.id !== String(id),
            ),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          };
        },
      );
      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["services", "index"], context.previousLists);
      }
      toast.error(t("services.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["services", id] });
      toast.success(t("services.messages.delete_success"), {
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
