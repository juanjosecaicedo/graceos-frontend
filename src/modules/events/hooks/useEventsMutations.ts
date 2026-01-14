import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Event as AppEvent, EventCreateData, EventUpdateData } from "@/modules/events/types"
import { ApiError } from "@/types/Api";
import { eventsApi } from "@/modules/events/api-client/events";
import { eventKeys } from "@/modules/events/types/event-keys";
import { parseISO } from "date-fns";
import { toast } from "sonner"

type CreateEventContext = {
  previousEvents: unknown
  tempItem: AppEvent
}

type UpdateEventContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteEventContext = UpdateEventContext

export const useEventsMutations = () => {
  const queryClient = useQueryClient();

  const createEvent = useMutation<{ data: AppEvent }, ApiError, EventCreateData, CreateEventContext>({
    mutationFn: (data: EventCreateData) => eventsApi.create(data),
    onMutate: async (newItem): Promise<CreateEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() })

      const previousEvents = queryClient.getQueryData<{ data: AppEvent[] }>(eventKeys.lists())
      const tempItem = {
        ...newItem,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        start: parseISO(newItem.start).toISOString(),
        end: parseISO(newItem.end).toISOString(),
      } as unknown as AppEvent

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            total: (oldData.total || 0) + 1
          }
        }
      )
      return { previousEvents, tempItem }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
      queryClient.invalidateQueries({ queryKey: eventKeys.statistics() })
      toast.success('Evento creado', {
        position: 'top-right',
      })
    },
    onError: (error, variables, context) => {
      if (context?.previousEvents) {
        queryClient.setQueryData(eventKeys.lists(), context.previousEvents)
      }
      toast.error('Error al crear el evento', {
        position: 'top-right',
        description: error.message,
      })
    }
  })

  const updateEvent = useMutation<{ data: AppEvent }, ApiError, EventUpdateData, UpdateEventContext>({
    mutationFn: ({ id, ...data }: EventUpdateData) => eventsApi.update(id, data),
    onMutate: async ({ id, ...updateData }): Promise<UpdateEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.detail(id) })
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() })

      const previousItem = queryClient.getQueryData<{ data: AppEvent }>(eventKeys.detail(id))
      const previousLists = queryClient.getQueryData<{ data: AppEvent[] }>(eventKeys.lists())

      queryClient.setQueryData(eventKeys.detail(id), (old: AppEvent | undefined) => {
        if (!old) return old
        return {
          ...old,
          ...updateData,
          updatedAt: new Date().toISOString(),
          start: parseISO(old.start).toISOString(),
          end: parseISO(old.end).toISOString(),
          _isOptimistic: true
        }
      })

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.map((item: AppEvent) =>
              item.id === id
                ? {
                  ...item,
                  ...updateData,
                  updatedAt: new Date().toISOString(),
                  start: parseISO(item.start).toISOString(),
                  end: parseISO(item.end).toISOString(),
                  _isOptimistic: true
                }
                : item
            )
          }
        }
      )
      return { previousItem, previousLists, id }
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(eventKeys.lists(), context.previousLists)
      }
      if (context?.previousItem) {
        queryClient.setQueryData(eventKeys.detail(context.id), context.previousItem)
      }

      toast.error('Error al actualizar el evento', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: async (data, { id }) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() })
      queryClient.invalidateQueries({ queryKey: eventKeys.statistics() })

      toast.success('Evento actualizado', {
        position: 'top-right',
      })
    }
  })

  const deleteEvent = useMutation<void, ApiError, string, DeleteEventContext>({
    mutationFn: (id: number | string) => eventsApi.delete(id),
    onMutate: async (id): Promise<DeleteEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() })

      const previousLists = queryClient.getQueryData<{ data: AppEvent[] }>(eventKeys.lists())
      const previousItem = queryClient.getQueryData<AppEvent>(eventKeys.detail(id))

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: any) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: AppEvent) => item.id !== id),
            total: oldData.total - 1
          }
        }
      )

      return { previousLists, previousItem, id }
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(eventKeys.lists(), context.previousItem)
      }

      toast.error('Error al eliminar evento', {
        position: 'top-right',
        description: error.message,
      })
    },

    onSuccess: async (data, id) => {
      queryClient.removeQueries({ queryKey: eventKeys.detail(id) })
      await queryClient.invalidateQueries({ queryKey: eventKeys.statistics() })

      toast.success('Eliminar evento', {
        position: 'top-right',
        description: 'El evento ha sido eliminado.',
      })
    }
  })

  return {
    createEvent,
    updateEvent,
    deleteEvent
  }
};