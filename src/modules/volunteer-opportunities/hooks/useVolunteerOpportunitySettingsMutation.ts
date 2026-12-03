import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { volunteerOpportunitiesApi } from "@/modules/volunteer-opportunities/api-client/volunteer-opportunities";
import { volunteerOpportunityKeys } from "@/modules/volunteer-opportunities/types/volunteer-opportunity-keys";
import { VolunteerOpportunitySettings } from "@/modules/volunteer-opportunities/types";

export const useVolunteerOpportunitySettingsMutation = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const updateSettings = useMutation<
    VolunteerOpportunitySettings,
    ApiError,
    Partial<VolunteerOpportunitySettings>
  >({
    mutationFn: (data) => volunteerOpportunitiesApi.updateSettings(data),
    onSuccess: (data) => {
      queryClient.setQueryData(volunteerOpportunityKeys.settings(), data);
      toast.success(t("volunteering.settings.messages.save_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("volunteering.settings.messages.save_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  return { updateSettings };
};

