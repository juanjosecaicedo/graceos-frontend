import { useQueryClient, useMutation } from "@tanstack/react-query";
import { EventResource, EventCreateData, EventUpdateData, EventsCollection } from "@/modules/events/types"
import { ApiError } from "@/types/Api";
import { eventsApi } from "@/modules/events/api-client/events";
import { eventKeys } from "@/modules/events/types/event-keys";
import { toast } from "sonner"
import { useTranslation } from "@/context/i18n-context";

type CreateEventContext = {
  previousEvents: unknown
  tempItem: EventResource
}

type UpdateEventContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteEventContext = UpdateEventContext

export const useEventsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const createEvent = useMutation<EventResource, ApiError, EventCreateData, CreateEventContext>({
    mutationFn: (data: EventCreateData) => eventsApi.create(data),
    onMutate: async (newItem): Promise<CreateEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() })

      const previousEvents = queryClient.getQueryData(eventKeys.lists())
      const tempItem: EventResource = {
        id: String(Date.now()),
        type: 'events',
        attributes: {
          title: newItem.title,
          description: newItem.description,
          category: newItem.category ?? null,
          start_date: newItem.start_date,
          end_date: newItem.end_date,
          status: newItem.status ?? 'active',
          location: newItem.location,
          expected_attendees: newItem.expected_attendees ?? null,
          notification_recipients: newItem.notification_recipients,
          file_id: newItem.file_id ?? null,
          file: null,
          church_id: newItem.church_id,
          is_paid: newItem.is_paid ?? false,
          price: newItem.price ?? 0,
          currency: newItem.currency ?? "COP",
          requires_registration: newItem.requires_registration ?? false,
          max_capacity: newItem.max_capacity ?? null,
          registration_start_date: newItem.registration_start_date ?? null,
          registration_end_date: newItem.registration_end_date ?? null,
          allow_guest_registration: newItem.allow_guest_registration ?? true,
          target_audience: newItem.target_audience ?? "general",
          location_type: newItem.location_type ?? "in_person",
          meeting_link: newItem.meeting_link ?? null,
          is_public: newItem.is_public ?? true,
          registered_count: 0,
          is_full: false,
          is_registration_open: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      }

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: EventsCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total || 0) + 1 }
          }
        }
      )
      return { previousEvents, tempItem }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
      queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() })
      queryClient.invalidateQueries({ queryKey: ['events', 'planning'] })
      toast.success(t("events.messages.create_success"), { position: 'top-right' })
    },
    onError: (error, _variables, context) => {
      if (context?.previousEvents) {
        queryClient.setQueryData(eventKeys.lists(), context.previousEvents)
      }
      toast.error(t("events.messages.api_create_error"), {
        position: 'top-right',
        description: error.message,
      })
    }
  })

  const updateEvent = useMutation<EventResource, ApiError, EventUpdateData, UpdateEventContext>({
    mutationFn: ({ id, ...data }: EventUpdateData) => eventsApi.update(id, data),
    onMutate: async ({ id, ...updateData }): Promise<UpdateEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.detail(id) })
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() })

      const previousItem = queryClient.getQueryData(eventKeys.detail(id))
      const previousLists = queryClient.getQueryData(eventKeys.lists())

      queryClient.setQueryData(eventKeys.detail(id), (old: EventResource | undefined) => {
        if (!old) return old
        return {
          ...old,
          attributes: {
            ...old.attributes,
            ...updateData,
            updated_at: new Date().toISOString(),
          }
        }
      })

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: EventsCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: EventResource) =>
              item.id === String(id)
                ? {
                  ...item,
                  attributes: {
                    ...item.attributes,
                    ...updateData,
                    updated_at: new Date().toISOString(),
                  }
                }
                : item
            )
          }
        }
      )
      return { previousItem, previousLists, id }
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(eventKeys.lists(), context.previousLists)
      }
      if (context?.previousItem) {
        queryClient.setQueryData(eventKeys.detail(context.id), context.previousItem)
      }
      toast.error(t("events.messages.api_update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
      queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() })
      queryClient.invalidateQueries({ queryKey: ['events', 'planning'] })
      toast.success(t("events.messages.update_success"), { position: 'top-right' })
    }
  })

  const deleteEvent = useMutation<void, ApiError, string, DeleteEventContext>({
    mutationFn: (id: number | string) => eventsApi.delete(id),
    onMutate: async (id): Promise<DeleteEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() })

      const previousLists = queryClient.getQueryData(eventKeys.lists())
      const previousItem = queryClient.getQueryData(eventKeys.detail(id))

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: EventsCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: EventResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: Math.max((oldData.meta?.total || 1) - 1, 0) }
          }
        }
      )

      return { previousLists, previousItem, id }
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(eventKeys.lists(), context.previousLists)
      }
      toast.error(t("events.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: async (_data, id) => {
      queryClient.removeQueries({ queryKey: eventKeys.detail(id) })
      await queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() })
      await queryClient.invalidateQueries({ queryKey: ['events', 'planning'] })
      toast.success(t("events.messages.delete_success"), {
        position: 'top-right',
        description: t("events.messages.delete_success_desc"),
      })
    }
  })

  const publishPlanning = useMutation<
    { message: string; published_count: number },
    ApiError,
    { church_id: number; year: number; event_ids?: number[] }
  >({
    mutationFn: (data) => eventsApi.publishPlanning(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['events', 'planning'] })
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
      queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() })
      toast.success(data.message || t("events.messages.publish_planning_success"), {
        position: 'top-right',
      })
    },
    onError: (error) => {
      toast.error(t("events.messages.publish_planning_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const clearPlanningDrafts = useMutation<
    { message: string; cleared_count: number },
    ApiError,
    { church_id: number; year: number; event_ids?: number[] }
  >({
    mutationFn: (data) => eventsApi.clearPlanningDrafts(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['events', 'planning'] })
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
      queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() })
      toast.success(data.message || t("events.messages.clear_drafts_success"), {
        position: 'top-right',
      })
    },
    onError: (error) => {
      toast.error(t("events.messages.clear_drafts_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return {
    createEvent,
    updateEvent,
    deleteEvent,
    publishPlanning,
    clearPlanningDrafts,
  }
};
