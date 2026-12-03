import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CreateData,
  DataResponse,
  UpdateData,
} from "@/modules/commercial-users/types/tax-responsibilities";
import { ApiError } from "@/types/Api";
import { taxResponsibilitiesApi } from "@/modules/commercial-users/api-client/tax-responsibilities";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useTaxResponsibilitiesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const queryKey = ["commercial-users", "tax-responsibilities"];

  const create = useMutation<DataResponse, ApiError, CreateData>({
    mutationFn: (data) => taxResponsibilitiesApi.create(data),
    onSuccess: (_data, newItem) => {
      queryClient.invalidateQueries({ queryKey });
      toast.success(t("commercial-users.messages.tax_create_success"), {
        description: t("commercial-users.messages.tax_name_desc", {
          name: newItem.name ?? "",
        }),
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("commercial-users.messages.tax_create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const update = useMutation<DataResponse, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }: UpdateData) =>
      taxResponsibilitiesApi.update(id, data),
    onSuccess: (_data, newItem) => {
      queryClient.invalidateQueries({ queryKey });
      toast.success(t("commercial-users.messages.tax_update_success"), {
        description: t("commercial-users.messages.tax_name_desc", {
          name: newItem.name ?? "",
        }),
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("commercial-users.messages.tax_update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => taxResponsibilitiesApi.delete(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.removeQueries({ queryKey: [...queryKey, id] });
      toast.success(t("commercial-users.messages.tax_delete_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("commercial-users.messages.tax_delete_error"), {
        position: "top-right",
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
