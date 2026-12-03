import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { volunteerEnrollmentsApi } from "@/modules/volunteer-enrollments/api-client/volunteer-enrollments";
import { volunteerEnrollmentKeys } from "@/modules/volunteer-enrollments/types/volunteer-enrollment-keys";
import { volunteerOpportunityKeys } from "@/modules/volunteer-opportunities/types/volunteer-opportunity-keys";
import {
  VolunteerEnrollmentCreateData,
  VolunteerEnrollmentUpdateData,
  VolunteerEnrollmentResponse,
} from "@/modules/volunteer-enrollments/types";
import { useVolunteerEnrollmentStatusMutations } from "./useVolunteerEnrollmentStatusMutations";
export { useVolunteerEnrollmentStatusMutations } from "./useVolunteerEnrollmentStatusMutations";

export const useVolunteerEnrollmentsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const statusMutations = useVolunteerEnrollmentStatusMutations();

  const invalidateAfterChange = (response: VolunteerEnrollmentResponse) => {
    const oppId = response.data.attributes.volunteer_opportunity_id;
    queryClient.invalidateQueries({ queryKey: volunteerEnrollmentKeys.lists() });
    queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.detail(oppId) });
    queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
  };

  const createEnrollment = useMutation<VolunteerEnrollmentResponse, ApiError, VolunteerEnrollmentCreateData>({
    mutationFn: (data) => volunteerEnrollmentsApi.create(data),
    onSuccess: (data) => {
      invalidateAfterChange(data);
      toast.success(t("volunteering.enrollments.messages.create_success"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.create_error"), { position: "top-right", description: error.message });
    },
  });

  const updateEnrollment = useMutation<VolunteerEnrollmentResponse, ApiError, VolunteerEnrollmentUpdateData>({
    mutationFn: ({ id, ...data }) => volunteerEnrollmentsApi.update(id, data),
    onSuccess: (data) => {
      invalidateAfterChange(data);
      toast.success(t("volunteering.enrollments.messages.update_success"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.update_error"), { position: "top-right", description: error.message });
    },
  });

  const deleteEnrollment = useMutation<void, ApiError, { id: string | number; opportunityId: string | number }>({
    mutationFn: ({ id }) => volunteerEnrollmentsApi.delete(id),
    onSuccess: (_data, v) => {
      queryClient.invalidateQueries({ queryKey: volunteerEnrollmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.detail(v.opportunityId) });
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
      toast.success(t("volunteering.enrollments.messages.delete_success"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.delete_error"), { position: "top-right", description: error.message });
    },
  });

  return { createEnrollment, updateEnrollment, deleteEnrollment, ...statusMutations };
};
