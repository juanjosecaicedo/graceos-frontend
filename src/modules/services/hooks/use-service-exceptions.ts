import { useMutation, useQuery, useQueryClient, UseQueryOptions } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { serviceExceptionsApi } from "../api-client/service-exceptions";
import {
  CreateServiceExceptionPayload,
  ServiceException,
  ServiceExceptionFilters,
  ServiceExceptionsCollection,
  UpdateServiceExceptionPayload,
} from "../types";

export const useServiceExceptions = (
  filters: ServiceExceptionFilters,
  options?: Omit<UseQueryOptions<ServiceExceptionsCollection, ApiError>, "queryKey" | "queryFn">,
) => {
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["service-exceptions", "index", filters],
    queryFn: () => serviceExceptionsApi.index(filters),
    meta: {
      tags: ["service-exceptions"],
      errorMessage: t("services.exceptions.messages.load_error"),
    },
    ...options,
  });
};

export const useServiceExceptionMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["service-exceptions"] });
    queryClient.invalidateQueries({ queryKey: ["services"] });
  };

  const create = useMutation<
    { data: ServiceException | ServiceException[] },
    ApiError,
    CreateServiceExceptionPayload
  >({
    mutationFn: (data) => serviceExceptionsApi.create(data),
    onSuccess: () => {
      toast.success(t("services.exceptions.messages.create_success"));
      invalidateAll();
    },
    onError: (error) => {
      toast.error(t("services.exceptions.messages.create_error"), {
        description: error.message,
      });
    },
  });

  const update = useMutation<
    { data: ServiceException | ServiceException[] },
    ApiError,
    UpdateServiceExceptionPayload
  >({
    mutationFn: ({ id, ...data }) => serviceExceptionsApi.update(id, data),
    onSuccess: () => {
      toast.success(t("services.exceptions.messages.update_success"));
      invalidateAll();
    },
    onError: (error) => {
      toast.error(t("services.exceptions.messages.update_error"), {
        description: error.message,
      });
    },
  });

  const destroy = useMutation<void, ApiError, number | string>({
    mutationFn: (id) => serviceExceptionsApi.delete(id),
    onSuccess: () => {
      toast.success(t("services.exceptions.messages.delete_success"));
      invalidateAll();
    },
    onError: (error) => {
      toast.error(t("services.exceptions.messages.delete_error"), {
        description: error.message,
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
