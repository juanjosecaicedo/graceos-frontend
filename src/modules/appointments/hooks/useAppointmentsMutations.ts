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
  MeetingLinkData,
} from '@/modules/appointments/types'
import { ApiError } from '@/types/Api'
import { useTranslation } from "@/context/i18n-context";

export const useAppointmentsMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation();

  const create = useMutation<{ data: AppointmentResource }, ApiError, CreateAppointmentData>({
    mutationFn: (data) => appointmentsApi.create(data),
    onSuccess: () => {
      toast.success(t("appointments.messages.create_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
    onError: (error) => {
      toast.error(t("appointments.messages.create_error"), {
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
      toast.success(t("appointments.messages.update_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
    },
    onError: (error) => {
      toast.error(t("appointments.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const destroy = useMutation<
    void,
    ApiError,
    string | number,
    { previousLists: AppointmentsCollection | undefined }
  >({
    mutationFn: (id) => appointmentsApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['appointments'] })
      const previousLists = queryClient.getQueryData<AppointmentsCollection>(['appointments', 'index'])
      queryClient.setQueriesData(
        { queryKey: ['appointments', 'index'], exact: false },
        (old: AppointmentsCollection | undefined) => {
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
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointments', 'index'], context.previousLists)
      }
      toast.error(t("appointments.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success(t("appointments.messages.delete_success"), { position: 'top-right' })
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
      toast.success(t("appointments.messages.assign_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
    },
    onError: (error) => {
      toast.error(t("appointments.messages.assign_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const confirm = useMutation<{ data: AppointmentResource }, ApiError, string | number>({
    mutationFn: (id) => appointmentsApi.confirm(id),
    onSuccess: (_data, id) => {
      toast.success(t("appointments.messages.confirm_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
      queryClient.invalidateQueries({ queryKey: ['appointment-count-by-status'] })
    },
    onError: (error) => {
      toast.error(t("appointments.messages.confirm_error"), {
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
      toast.success(t("appointments.messages.reject_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
      queryClient.invalidateQueries({ queryKey: ['appointment-count-by-status'] })
    },
    onError: (error) => {
      toast.error(t("appointments.messages.reject_error"), {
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
      toast.success(t("appointments.messages.absent_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
      queryClient.invalidateQueries({ queryKey: ['appointment-count-by-status'] })
    },
    onError: (error) => {
      toast.error(t("appointments.messages.absent_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const updateMeetingLink = useMutation<
    { data: AppointmentResource },
    ApiError,
    { id: string | number } & MeetingLinkData
  >({
    mutationFn: ({ id, ...data }) => appointmentsApi.updateMeetingLink(id, data),
    onSuccess: (_data, vars) => {
      toast.success(t("appointments.messages.meeting_link_success") || "Enlace de reunión actualizado exitosamente", { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'show', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['appointments', 'index'] })
    },
    onError: (error) => {
      toast.error(t("appointments.messages.meeting_link_error") || "Error al actualizar el enlace de reunión", {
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
    updateMeetingLink,
    isLoading:
      create.isPending ||
      update.isPending ||
      destroy.isPending ||
      assign.isPending ||
      confirm.isPending ||
      reject.isPending ||
      markAbsent.isPending ||
      updateMeetingLink.isPending,
  }
}

export const useAppointmentCategoriesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation();

  const create = useMutation<
    { data: AppointmentCategoryResource },
    ApiError,
    CreateCategoryData,
    { previousLists: AppointmentCategoriesCollection | undefined; tempItem: AppointmentCategoryResource }
  >({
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
        (old: AppointmentCategoriesCollection | undefined) => {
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
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointment-categories', 'index'], context.previousLists)
      }
      toast.error(t("appointments.messages.category_create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, newItem) => {
      toast.success(t("appointments.messages.category_create_success"), {
        description: t("appointments.messages.name_desc", { name: newItem.name }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['appointment-categories'] })
    },
  })

  const update = useMutation<
    { data: AppointmentCategoryResource },
    ApiError,
    { id: string | number } & UpdateCategoryData,
    { previousLists: AppointmentCategoriesCollection | undefined; id: string | number }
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
        (old: AppointmentCategoriesCollection | undefined) => {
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
    onError: (error, _vars, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointment-categories', 'index'], context.previousLists)
      }
      toast.error(t("appointments.messages.category_update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, vars) => {
      toast.success(t("appointments.messages.category_update_success"), {
        description: t("appointments.messages.name_desc", { name: vars.name ?? '' }),
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['appointment-categories'] })
    },
  })

  const destroy = useMutation<
    void,
    ApiError,
    string | number,
    { previousLists: AppointmentCategoriesCollection | undefined }
  >({
    mutationFn: (id) => appointmentsApi.deleteCategory(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['appointment-categories'] })
      const previousLists = queryClient.getQueryData<AppointmentCategoriesCollection>([
        'appointment-categories',
        'index',
      ])
      queryClient.setQueriesData(
        { queryKey: ['appointment-categories', 'index'], exact: false },
        (old: AppointmentCategoriesCollection | undefined) => {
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
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['appointment-categories', 'index'], context.previousLists)
      }
      toast.error(t("appointments.messages.category_delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success(t("appointments.messages.category_delete_success"), { position: 'top-right' })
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
  const { t } = useTranslation();

  const updateSettings = useMutation<AppointmentSettings, ApiError, AppointmentSettings>({
    mutationFn: (data) => appointmentsApi.updateSettings(data),
    onSuccess: (data) => {
      toast.success(t("appointments.messages.settings_save_success"), { position: 'top-right' })
      queryClient.setQueryData(['appointment-settings'], data)
    },
    onError: (error) => {
      toast.error(t("appointments.messages.settings_save_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return { updateSettings }
}
