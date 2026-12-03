import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { volunteerOpportunitiesApi } from "@/modules/volunteer-opportunities/api-client/volunteer-opportunities";
import { volunteerOpportunityKeys } from "@/modules/volunteer-opportunities/types/volunteer-opportunity-keys";
import {
  VolunteerOpportunityCreateData,
  VolunteerOpportunityUpdateData,
  VolunteerOpportunityResponse,
} from "@/modules/volunteer-opportunities/types";
export { useVolunteerOpportunitySettingsMutation } from "./useVolunteerOpportunitySettingsMutation";

export const useVolunteerOpportunitiesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const createOpportunity = useMutation<
    VolunteerOpportunityResponse,
    ApiError,
    VolunteerOpportunityCreateData
  >({
    mutationFn: (data) => volunteerOpportunitiesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
      toast.success(t("volunteering.opportunities.messages.create_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("volunteering.opportunities.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const updateOpportunity = useMutation<
    VolunteerOpportunityResponse,
    ApiError,
    { id: string | number; data: VolunteerOpportunityUpdateData }
  >({
    mutationFn: ({ id, data }) => volunteerOpportunitiesApi.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: volunteerOpportunityKeys.detail(variables.id),
      });
      toast.success(t("volunteering.opportunities.messages.update_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("volunteering.opportunities.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const deleteOpportunity = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => volunteerOpportunitiesApi.delete(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
      queryClient.removeQueries({
        queryKey: volunteerOpportunityKeys.detail(id),
      });
      toast.success(t("volunteering.opportunities.messages.delete_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("volunteering.opportunities.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  return { createOpportunity, updateOpportunity, deleteOpportunity };
};
