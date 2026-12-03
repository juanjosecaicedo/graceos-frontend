import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { appointmentsApi } from "@/modules/appointments/api-client/appointments";
import {
  AppointmentCategoryResource,
  CreateCategoryData,
  UpdateCategoryData,
} from "@/modules/appointments/types";
import { ApiError } from "@/types/Api";
import { useTranslation } from "@/context/i18n-context";

export const useAppointmentCategoriesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<{ data: AppointmentCategoryResource }, ApiError, CreateCategoryData>({
    mutationFn: (data) => appointmentsApi.createCategory(data),
    onError: (error) => toast.error(t("appointments.messages.category_create_error"), { description: error.message }),
    onSuccess: () => {
      toast.success(t("appointments.messages.category_create_success"));
      queryClient.invalidateQueries({ queryKey: ["appointment-categories"] });
    },
  });

  const update = useMutation<
    { data: AppointmentCategoryResource },
    ApiError,
    { id: string | number } & UpdateCategoryData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.updateCategory(id, data),
    onError: (error) => toast.error(t("appointments.messages.category_update_error"), { description: error.message }),
    onSuccess: () => {
      toast.success(t("appointments.messages.category_update_success"));
      queryClient.invalidateQueries({ queryKey: ["appointment-categories"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => appointmentsApi.deleteCategory(id),
    onError: (error) => toast.error(t("appointments.messages.category_delete_error"), { description: error.message }),
    onSuccess: () => {
      toast.success(t("appointments.messages.category_delete_success"));
      queryClient.invalidateQueries({ queryKey: ["appointment-categories"] });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};

