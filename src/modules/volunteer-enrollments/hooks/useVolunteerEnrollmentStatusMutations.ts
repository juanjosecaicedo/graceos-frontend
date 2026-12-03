import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { volunteerEnrollmentsApi } from "@/modules/volunteer-enrollments/api-client/volunteer-enrollments";
import { volunteerEnrollmentKeys } from "@/modules/volunteer-enrollments/types/volunteer-enrollment-keys";
import { volunteerOpportunityKeys } from "@/modules/volunteer-opportunities/types/volunteer-opportunity-keys";
import { VolunteerEnrollmentResponse } from "@/modules/volunteer-enrollments/types";

export const useVolunteerEnrollmentStatusMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidateAfterChange = (response: VolunteerEnrollmentResponse) => {
    const opportunityId = response.data.attributes.volunteer_opportunity_id;
    queryClient.invalidateQueries({ queryKey: volunteerEnrollmentKeys.lists() });
    queryClient.invalidateQueries({
      queryKey: volunteerOpportunityKeys.detail(opportunityId),
    });
    queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() });
  };

  const approveEnrollment = useMutation<
    VolunteerEnrollmentResponse,
    ApiError,
    string | number
  >({
    mutationFn: (id) => volunteerEnrollmentsApi.approve(id),
    onSuccess: (data) => {
      invalidateAfterChange(data);
      toast.success(t("volunteering.enrollments.messages.approve_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.approve_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const rejectEnrollment = useMutation<
    VolunteerEnrollmentResponse,
    ApiError,
    { id: string | number; reason: string }
  >({
    mutationFn: ({ id, reason }) => volunteerEnrollmentsApi.reject(id, reason),
    onSuccess: (data) => {
      invalidateAfterChange(data);
      toast.success(t("volunteering.enrollments.messages.reject_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.reject_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const withdrawEnrollment = useMutation<
    VolunteerEnrollmentResponse,
    ApiError,
    string | number
  >({
    mutationFn: (id) => volunteerEnrollmentsApi.withdraw(id),
    onSuccess: (data) => {
      invalidateAfterChange(data);
      toast.success(t("volunteering.enrollments.messages.withdraw_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.withdraw_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  return { approveEnrollment, rejectEnrollment, withdrawEnrollment };
};

