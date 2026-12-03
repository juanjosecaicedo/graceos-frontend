import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { appointmentsApi } from "@/modules/appointments/api-client/appointments";
import {
  AppointmentResource,
  AssignData,
  RejectData,
  AbsentData,
  MeetingLinkData,
} from "@/modules/appointments/types";
import { ApiError } from "@/types/Api";
import { useTranslation } from "@/context/i18n-context";

export const useAppointmentActionsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidate = (id?: string | number) => {
    if (id) queryClient.invalidateQueries({ queryKey: ["appointments", "show", id] });
    queryClient.invalidateQueries({ queryKey: ["appointments", "index"] });
  };

  const assign = useMutation<{ data: AppointmentResource }, ApiError, { id: string | number } & AssignData>({
    mutationFn: ({ id, ...data }) => appointmentsApi.assign(id, data),
    onError: (err) => toast.error(t("appointments.messages.assign_error"), { description: err.message }),
    onSuccess: (_, vars) => {
      toast.success(t("appointments.messages.assign_success"));
      invalidate(vars.id);
    },
  });

  const confirm = useMutation<{ data: AppointmentResource }, ApiError, string | number>({
    mutationFn: (id) => appointmentsApi.confirm(id),
    onError: (err) => toast.error(t("appointments.messages.confirm_error"), { description: err.message }),
    onSuccess: (_, id) => {
      toast.success(t("appointments.messages.confirm_success"));
      invalidate(id);
    },
  });

  const reject = useMutation<{ data: AppointmentResource }, ApiError, { id: string | number } & RejectData>({
    mutationFn: ({ id, ...data }) => appointmentsApi.reject(id, data),
    onError: (err) => toast.error(t("appointments.messages.reject_error"), { description: err.message }),
    onSuccess: (_, vars) => {
      toast.success(t("appointments.messages.reject_success"));
      invalidate(vars.id);
    },
  });

  const markAbsent = useMutation<{ data: AppointmentResource }, ApiError, { id: string | number } & AbsentData>({
    mutationFn: ({ id, ...data }) => appointmentsApi.markAbsent(id, data),
    onError: (err) => toast.error(t("appointments.messages.absent_error"), { description: err.message }),
    onSuccess: (_, vars) => {
      toast.success(t("appointments.messages.absent_success"));
      invalidate(vars.id);
    },
  });

  const updateMeetingLink = useMutation<{ data: AppointmentResource }, ApiError, { id: string | number } & MeetingLinkData>({
    mutationFn: ({ id, ...data }) => appointmentsApi.updateMeetingLink(id, data),
    onError: (err) => toast.error(t("appointments.messages.meeting_link_error"), { description: err.message }),
    onSuccess: (_, vars) => {
      toast.success(t("appointments.messages.meeting_link_success"));
      invalidate(vars.id);
    },
  });

  return { assign, confirm, reject, markAbsent, updateMeetingLink };
};

