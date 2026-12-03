import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { appointmentsApi } from "@/modules/appointments/api-client/appointments";
import {
  AppointmentResource,
  CreateAppointmentData,
  UpdateAppointmentData,
} from "@/modules/appointments/types";
import { ApiError } from "@/types/Api";
import { useTranslation } from "@/context/i18n-context";
import { useAppointmentActionsMutations } from "./useAppointmentActionsMutations";

export { useAppointmentCategoriesMutations } from "./useAppointmentCategoriesMutations";
export { useAppointmentSettingsMutation } from "./useAppointmentSettingsMutation";
export { useAppointmentActionsMutations };

export const useAppointmentsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const actions = useAppointmentActionsMutations();

  const create = useMutation<{ data: AppointmentResource }, ApiError, CreateAppointmentData>({
    mutationFn: (data) => appointmentsApi.create(data),
    onError: (error) => toast.error(t("appointments.messages.create_error"), { description: error.message }),
    onSuccess: () => {
      toast.success(t("appointments.messages.create_success"));
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });

  const update = useMutation<
    { data: AppointmentResource },
    ApiError,
    { id: string | number } & UpdateAppointmentData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.update(id, data),
    onError: (error) => toast.error(t("appointments.messages.update_error"), { description: error.message }),
    onSuccess: (_data, vars) => {
      toast.success(t("appointments.messages.update_success"));
      queryClient.invalidateQueries({ queryKey: ["appointments", "show", vars.id] });
      queryClient.invalidateQueries({ queryKey: ["appointments", "index"] });
    },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => appointmentsApi.delete(id),
    onError: (error) => toast.error(t("appointments.messages.delete_error"), { description: error.message }),
    onSuccess: () => {
      toast.success(t("appointments.messages.delete_success"));
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });

  const isLoading =
    create.isPending ||
    update.isPending ||
    destroy.isPending ||
    actions.assign.isPending ||
    actions.confirm.isPending ||
    actions.reject.isPending ||
    actions.markAbsent.isPending ||
    actions.updateMeetingLink.isPending;

  return { create, update, destroy, ...actions, isLoading };
};
