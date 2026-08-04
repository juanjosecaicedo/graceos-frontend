import { useQueryClient, useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { useTranslation } from "@/context/i18n-context"
import { ApiError } from "@/types/Api"
import { volunteerOpportunitiesApi } from "@/modules/volunteer-opportunities/api-client/volunteer-opportunities"
import { volunteerOpportunityKeys } from "@/modules/volunteer-opportunities/types/volunteer-opportunity-keys"
import {
  VolunteerOpportunityResource,
  VolunteerOpportunitiesCollection,
  VolunteerOpportunityCreateData,
  VolunteerOpportunityUpdateData,
  VolunteerOpportunityResponse,
  VolunteerOpportunitySettings,
} from "@/modules/volunteer-opportunities/types"

type CreateOpportunityContext = {
  previousLists: unknown
}

type UpdateOpportunityContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteOpportunityContext = {
  previousLists: unknown
}

export const useVolunteerOpportunitiesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const createOpportunity = useMutation<VolunteerOpportunityResponse, ApiError, VolunteerOpportunityCreateData, CreateOpportunityContext>({
    mutationFn: (data) => volunteerOpportunitiesApi.create(data),
    onMutate: async (newItem): Promise<CreateOpportunityContext> => {
      await queryClient.cancelQueries({ queryKey: volunteerOpportunityKeys.lists() })

      const previousLists = queryClient.getQueryData(volunteerOpportunityKeys.lists())
      const tempItem: VolunteerOpportunityResource = {
        id: String(Date.now()),
        type: 'volunteer_opportunities',
        attributes: {
          church_id: newItem.church_id ?? null,
          created_by: null,
          title: newItem.title,
          description: newItem.description,
          required_skills: newItem.required_skills ?? [],
          time_commitment: newItem.time_commitment ?? null,
          start_date: newItem.start_date,
          end_date: newItem.end_date,
          volunteers_needed: newItem.volunteers_needed,
          status: newItem.status ?? 'open',
          status_label: newItem.status ?? 'open',
          enrolled_count: 0,
          spots_remaining: newItem.volunteers_needed,
          is_full: false,
          creator: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      }

      queryClient.setQueriesData(
        { queryKey: volunteerOpportunityKeys.lists(), exact: false },
        (oldData: VolunteerOpportunitiesCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total || 0) + 1 },
          }
        }
      )
      return { previousLists }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() })
      toast.success(t("volunteering.opportunities.messages.create_success"), { position: 'top-right' })
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(volunteerOpportunityKeys.lists(), context.previousLists)
      }
      toast.error(t("volunteering.opportunities.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const updateOpportunity = useMutation<VolunteerOpportunityResponse, ApiError, VolunteerOpportunityUpdateData, UpdateOpportunityContext>({
    mutationFn: ({ id, ...data }) => volunteerOpportunitiesApi.update(id, data),
    onMutate: async ({ id, ...updateData }): Promise<UpdateOpportunityContext> => {
      await queryClient.cancelQueries({ queryKey: volunteerOpportunityKeys.detail(id) })
      await queryClient.cancelQueries({ queryKey: volunteerOpportunityKeys.lists() })

      const previousItem = queryClient.getQueryData(volunteerOpportunityKeys.detail(id))
      const previousLists = queryClient.getQueryData(volunteerOpportunityKeys.lists())

      queryClient.setQueriesData(
        { queryKey: volunteerOpportunityKeys.lists(), exact: false },
        (oldData: VolunteerOpportunitiesCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: VolunteerOpportunityResource) =>
              item.id === String(id)
                ? { ...item, attributes: { ...item.attributes, ...updateData, updated_at: new Date().toISOString() } }
                : item
            ),
          }
        }
      )
      return { previousItem, previousLists, id }
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(volunteerOpportunityKeys.lists(), context.previousLists)
      }
      if (context?.previousItem) {
        queryClient.setQueryData(volunteerOpportunityKeys.detail(context.id), context.previousItem)
      }
      toast.error(t("volunteering.opportunities.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.lists() })
      queryClient.invalidateQueries({ queryKey: volunteerOpportunityKeys.detail(variables.id) })
      toast.success(t("volunteering.opportunities.messages.update_success"), { position: 'top-right' })
    },
  })

  const deleteOpportunity = useMutation<void, ApiError, string | number, DeleteOpportunityContext>({
    mutationFn: (id) => volunteerOpportunitiesApi.delete(id),
    onMutate: async (id): Promise<DeleteOpportunityContext> => {
      await queryClient.cancelQueries({ queryKey: volunteerOpportunityKeys.lists() })

      const previousLists = queryClient.getQueryData(volunteerOpportunityKeys.lists())

      queryClient.setQueriesData(
        { queryKey: volunteerOpportunityKeys.lists(), exact: false },
        (oldData: VolunteerOpportunitiesCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: VolunteerOpportunityResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: Math.max((oldData.meta?.total || 1) - 1, 0) },
          }
        }
      )
      return { previousLists }
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(volunteerOpportunityKeys.lists(), context.previousLists)
      }
      toast.error(t("volunteering.opportunities.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: volunteerOpportunityKeys.detail(id) })
      toast.success(t("volunteering.opportunities.messages.delete_success"), { position: 'top-right' })
    },
  })

  return { createOpportunity, updateOpportunity, deleteOpportunity }
}

export const useVolunteerOpportunitySettingsMutation = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const updateSettings = useMutation<VolunteerOpportunitySettings, ApiError, Partial<VolunteerOpportunitySettings>>({
    mutationFn: (data) => volunteerOpportunitiesApi.updateSettings(data),
    onSuccess: (data) => {
      queryClient.setQueryData(volunteerOpportunityKeys.settings(), data)
      toast.success(t("volunteering.settings.messages.save_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("volunteering.settings.messages.save_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return { updateSettings }
}
