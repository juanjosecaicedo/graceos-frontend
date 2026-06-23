import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { appointmentsApi } from '@/modules/appointments/api-client/appointments'
import {
  AppointmentResource,
  AppointmentsCollection,
  AppointmentCategoryResource,
  AppointmentCategoriesCollection,
  AppointmentSettings,
  CreateAppointmentData,
  UpdateAppointmentData,
  CreateCategoryData,
  UpdateCategoryData,
  AssignData,
  RejectData,
  AbsentData,
} from '@/modules/appointments/types'
import { ApiError } from '@/types/Api'

export const useAppointmentsMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<{ data: AppointmentResource }, ApiError, CreateAppointmentData>({
    mutationFn: (data) => appointmentsApi.create(data),
    onSuccess: () => {
      toast.success('Cita creada correctamente', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
    onError: (error) => {
      toast.error('Error al crear la cita', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const update = useMutation<
    { data: AppointmentResource },
    ApiError,
    { id: string | number } & UpdateAppointmentData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.update(id, data),
    onSuccess: (_data, vars) => {
      toast.success('Cita actualizada correctamente', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
    },
    onError: (error) => {
      toast.error('Error al actualizar la cita', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => appointmentsApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['appointments'] })
      const previousLists = queryClient.getQueryData<AppointmentsCollection>(['appointments', 'index'])
      queryClient.setQueriesData(
        { queryKey: ['appointments', 'index'], exact: false },
        (old: any) => {
          if (!old?.data) return old
          return {
            ...old,
            data: old.data.filter((item: AppointmentResource) => item.id !== String(id)),
            meta: { ...old.meta, total: (old.meta?.total ?? 1) - 1 },
          }
        }
      )
      return { previousLists }
    },
    onError: (error, _id, context: any) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointments', 'index'], context.previousLists)
      }
      toast.error('Error al eliminar la cita', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success('Cita eliminada correctamente', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })

  const assign = useMutation<
    { data: AppointmentResource },
    ApiError,
    { id: string | number } & AssignData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.assign(id, data),
    onSuccess: (_data, vars) => {
      toast.success('Responsable asignado correctamente', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
    },
    onError: (error) => {
      toast.error('Error al asignar responsable', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const confirm = useMutation<{ data: AppointmentResource }, ApiError, string | number>({
    mutationFn: (id) => appointmentsApi.confirm(id),
    onSuccess: (_data, id) => {
      toast.success('Cita confirmada correctamente', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
      queryClient.invalidateQueries({ queryKey: ['appointment-count-by-status'] })
    },
    onError: (error) => {
      toast.error('Error al confirmar la cita', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const reject = useMutation<
    { data: AppointmentResource },
    ApiError,
    { id: string | number } & RejectData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.reject(id, data),
    onSuccess: (_data, vars) => {
      toast.success('Cita rechazada', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
      queryClient.invalidateQueries({ queryKey: ['appointment-count-by-status'] })
    },
    onError: (error) => {
      toast.error('Error al rechazar la cita', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const markAbsent = useMutation<
    { data: AppointmentResource },
    ApiError,
    { id: string | number } & AbsentData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.markAbsent(id, data),
    onSuccess: (_data, vars) => {
      toast.success('Cita marcada como ausente', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
      queryClient.invalidateQueries({ queryKey: ['appointment-count-by-status'] })
    },
    onError: (error) => {
      toast.error('Error al marcar ausencia', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return {
    create,
    update,
    destroy,
    assign,
    confirm,
    reject,
    markAbsent,
    isLoading:
      create.isPending ||
      update.isPending ||
      destroy.isPending ||
      assign.isPending ||
      confirm.isPending ||
      reject.isPending ||
      markAbsent.isPending,
  }
}

export const useAppointmentCategoriesMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<{ data: AppointmentCategoryResource }, ApiError, CreateCategoryData>({
    mutationFn: (data) => appointmentsApi.createCategory(data),
    onMutate: async (newItem) => {
      await queryClient.cancelQueries({ queryKey: ['appointment-categories'] })
      const previousLists = queryClient.getQueryData<AppointmentCategoriesCollection>([
        'appointment-categories',
        'index',
      ])
      const tempItem: AppointmentCategoryResource = {
        id: String(Date.now()),
        type: 'appointment_categories',
        attributes: {
          ...newItem,
          description: newItem.description ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      }
      queryClient.setQueriesData(
        { queryKey: ['appointment-categories', 'index'], exact: false },
        (old: any) => {
          if (!old?.data) return old
          return {
            ...old,
            data: [tempItem, ...old.data],
            meta: { ...old.meta, total: (old.meta?.total ?? 0) + 1 },
          }
        }
      )
      return { previousLists, tempItem }
    },
    onError: (error, _newItem, context: any) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointment-categories', 'index'], context.previousLists)
      }
      toast.error('Error al crear la categoría', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success('Categoría creada correctamente', {
        description: `Nombre: ${newItem.name}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['appointment-categories'] })
    },
  })

  const update = useMutation<
    { data: AppointmentCategoryResource },
    ApiError,
    { id: string | number } & UpdateCategoryData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.updateCategory(id, data),
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: ['appointment-categories'] })
      const previousLists = queryClient.getQueryData<AppointmentCategoriesCollection>([
        'appointment-categories',
        'index',
      ])
      queryClient.setQueriesData(
        { queryKey: ['appointment-categories', 'index'], exact: false },
        (old: any) => {
          if (!old?.data) return old
          return {
            ...old,
            data: old.data.map((item: AppointmentCategoryResource) =>
              item.id === String(id)
                ? {
                  ...item,
                  attributes: {
                    ...item.attributes,
                    ...data,
                    updated_at: new Date().toISOString(),
                  },
                }
                : item
            ),
          }
        }
      )
      return { previousLists, id }
    },
    onError: (error, _vars, context: any) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointment-categories', 'index'], context.previousLists)
      }
      toast.error('Error al actualizar la categoría', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, vars) => {
      toast.success('Categoría actualizada correctamente', {
        description: `Nombre: ${vars.name ?? ''}`,
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['appointment-categories'] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => appointmentsApi.deleteCategory(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['appointment-categories'] })
      const previousLists = queryClient.getQueryData<AppointmentCategoriesCollection>([
        'appointment-categories',
        'index',
      ])
      queryClient.setQueriesData(
        { queryKey: ['appointment-categories', 'index'], exact: false },
        (old: any) => {
          if (!old?.data) return old
          return {
            ...old,
            data: old.data.filter((item: AppointmentCategoryResource) => item.id !== String(id)),
            meta: { ...old.meta, total: (old.meta?.total ?? 1) - 1 },
          }
        }
      )
      return { previousLists }
    },
    onError: (error, _id, context: any) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointment-categories', 'index'], context.previousLists)
      }
      toast.error('Error al eliminar la categoría', {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success('Categoría eliminada correctamente', { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointment-categories'] })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}

export const useAppointmentSettingsMutation = () => {
  const queryClient = useQueryClient()

  const updateSettings = useMutation<AppointmentSettings, ApiError, AppointmentSettings>({
    mutationFn: (data) => appointmentsApi.updateSettings(data),
    onSuccess: (data) => {
      toast.success('Configuración guardada correctamente', { position: 'top-right' })
      queryClient.setQueryData(['appointment-settings'], data)
    },
    onError: (error) => {
      toast.error('Error al guardar la configuración', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return { updateSettings }
}
