import { servicesApi } from "@/modules/services/api-client/services";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import {
  ServiceResource,
  CreateData,
  UpdateData,
} from "@/modules/services/types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useServicesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: ServiceResource }, ApiError, CreateData>({
    mutationFn: (data) => servicesApi.create(data),
    onError: (error) => {
      toast.error(t("services.messages.create_error"), {
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("services.messages.create_success"), {
        description: t("services.messages.name_desc", { name: newItem.name }),
      });
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
  });

  const update = useMutation<{ data: ServiceResource }, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }: UpdateData) => servicesApi.update(id, data),
    onError: (error) => {
      toast.error(t("services.messages.update_error"), {
        description: error.message,
      });
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("services.messages.update_success"), {
        description: t("services.messages.name_desc", {
          name: newItem.name ?? "",
        }),
      });
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
  });

  const destroy = useMutation<void, ApiError, number | string>({
    mutationFn: (id) => servicesApi.delete(id),
    onError: (error) => {
      toast.error(t("services.messages.delete_error"), {
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["services", id] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast.success(t("services.messages.delete_success"));
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
