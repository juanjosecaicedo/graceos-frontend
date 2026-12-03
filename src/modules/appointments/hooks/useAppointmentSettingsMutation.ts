import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { appointmentsApi } from "@/modules/appointments/api-client/appointments";
import { AppointmentSettings } from "@/modules/appointments/types";
import { ApiError } from "@/types/Api";
import { useTranslation } from "@/context/i18n-context";

export const useAppointmentSettingsMutation = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const updateSettings = useMutation<AppointmentSettings, ApiError, AppointmentSettings>({
    mutationFn: (data) => appointmentsApi.updateSettings(data),
    onError: (error) => {
      toast.error(t("appointments.messages.settings_error"), {
        description: error.message,
      });
    },
    onSuccess: () => {
      toast.success(t("appointments.messages.settings_success"));
      queryClient.invalidateQueries({ queryKey: ["appointments", "settings"] });
    },
  });

  return { updateSettings, isPending: updateSettings.isPending };
};

