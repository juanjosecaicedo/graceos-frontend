import { useQueryClient, useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { useTranslation } from "@/context/i18n-context"
import { ApiError } from "@/types/Api"
import { volunteerEnrollmentsApi } from "@/modules/volunteer-enrollments/api-client/volunteer-enrollments"
import { volunteerEnrollmentKeys } from "@/modules/volunteer-enrollments/types/volunteer-enrollment-keys"
import { volunteerOpportunityKeys } from "@/modules/volunteer-opportunities/types/volunteer-opportunity-keys"
import {
  VolunteerEnrollmentCreateData,
  VolunteerEnrollmentUpdateData,
  VolunteerEnrollmentResponse,
} from "@/modules/volunteer-enrollments/types"

export const useVolunteerEnrollmentsMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const invalidateAfterChange = (response: VolunteerEnrollmentResponse) => {
    const opportunityId = response.data.attributes.volunteer_opportunity_id
    queryClient.invalidateQueries({ queryKey: volunteerEnrollmentKeys.lists() })
    queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.detail(opportunityId) })
    queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() })
  }

  const createEnrollment = useMutation<VolunteerEnrollmentResponse, ApiError, VolunteerEnrollmentCreateData>({
    mutationFn: (data) => volunteerEnrollmentsApi.create(data),
    onSuccess: (data) => {
      invalidateAfterChange(data)
      toast.success(t("volunteering.enrollments.messages.create_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const updateEnrollment = useMutation<VolunteerEnrollmentResponse, ApiError, VolunteerEnrollmentUpdateData>({
    mutationFn: ({ id, ...data }) => volunteerEnrollmentsApi.update(id, data),
    onSuccess: (data) => {
      invalidateAfterChange(data)
      toast.success(t("volunteering.enrollments.messages.update_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const deleteEnrollment = useMutation<void, ApiError, { id: string | number; opportunityId: string | number }>({
    mutationFn: ({ id }) => volunteerEnrollmentsApi.delete(id),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: volunteerEnrollmentKeys.lists() })
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.detail(variables.opportunityId) })
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() })
      toast.success(t("volunteering.enrollments.messages.delete_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const approveEnrollment = useMutation<VolunteerEnrollmentResponse, ApiError, string | number>({
    mutationFn: (id) => volunteerEnrollmentsApi.approve(id),
    onSuccess: (data) => {
      invalidateAfterChange(data)
      toast.success(t("volunteering.enrollments.messages.approve_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.approve_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const rejectEnrollment = useMutation<VolunteerEnrollmentResponse, ApiError, { id: string | number; reason: string }>({
    mutationFn: ({ id, reason }) => volunteerEnrollmentsApi.reject(id, reason),
    onSuccess: (data) => {
      invalidateAfterChange(data)
      toast.success(t("volunteering.enrollments.messages.reject_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.reject_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const withdrawEnrollment = useMutation<VolunteerEnrollmentResponse, ApiError, string | number>({
    mutationFn: (id) => volunteerEnrollmentsApi.withdraw(id),
    onSuccess: (data) => {
      invalidateAfterChange(data)
      toast.success(t("volunteering.enrollments.messages.withdraw_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("volunteering.enrollments.messages.withdraw_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return {
    createEnrollment,
    updateEnrollment,
    deleteEnrollment,
    approveEnrollment,
    rejectEnrollment,
    withdrawEnrollment,
  }
}
