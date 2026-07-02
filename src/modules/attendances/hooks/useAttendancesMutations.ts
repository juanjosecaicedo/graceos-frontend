import { attendancesApi } from "@/modules/attendances/api-client/attendances"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { AttendanceResource, AttendancesCollection, BulkCreateData, CreateData, UpdateData } from "../types"
import { toast } from "sonner"
import { useTranslation } from "@/context/i18n-context";

type CreateContext = {
  previousLists: unknown
}

type UpdateContext = {
  previousItem: unknown
  previousLists: unknown
  id: string | number
}

type DeleteContext = UpdateContext

export const useAttendancesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation();

  const create = useMutation<{ data: AttendanceResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => attendancesApi.create(data),
    onMutate: async (): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['attendances'] })
      const previousLists = queryClient.getQueryData<AttendancesCollection>(['attendances', 'index'])
      return { previousLists }
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['attendances', 'index'], context.previousLists)
      }
      toast.error(t("attendances.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success(t("attendances.messages.create_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['attendances'] })
    },
  })

  const bulkCreate = useMutation<{ data: AttendanceResource[] }, ApiError, BulkCreateData, CreateContext>({
    mutationFn: (data) => attendancesApi.bulkCreate(data),
    onMutate: async (): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ['attendances'] })
      const previousLists = queryClient.getQueryData<AttendancesCollection>(['attendances', 'index'])
      return { previousLists }
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['attendances', 'index'], context.previousLists)
      }
      toast.error(t("attendances.messages.bulk_create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, vars) => {
      toast.success(t("attendances.messages.bulk_create_success", { count: vars.member_ids.length }), {
        position: 'top-right',
      })
      queryClient.invalidateQueries({ queryKey: ['attendances'] })
    },
  })

  const update = useMutation<{ data: AttendanceResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }: UpdateData) => attendancesApi.update(id, data),
    onMutate: async ({ id }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ['attendances'] })
      const previousItem = queryClient.getQueryData<AttendanceResource>(['attendances', id])
      const previousLists = queryClient.getQueryData<AttendancesCollection>(['attendances', 'index'])
      return { previousItem, previousLists, id: id! }
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['attendances', 'index'], context.previousLists)
      }
      toast.error(t("attendances.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      toast.success(t("attendances.messages.update_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['attendances'] })
    },
  })

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => attendancesApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ['attendances'] })
      const previousLists = queryClient.getQueryData<AttendancesCollection>(['attendances', 'index'])
      const previousItem = queryClient.getQueryData<AttendanceResource>(['attendances', id])

      queryClient.setQueriesData(
        { queryKey: ['attendances', 'index'], exact: false },
        (oldData: AttendancesCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: AttendanceResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 1) - 1 },
          }
        }
      )
      return { previousLists, previousItem, id }
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(['attendances', 'index'], context.previousLists)
      }
      toast.error(t("attendances.messages.delete_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['attendances', id] })
      toast.success(t("attendances.messages.delete_success"), { position: 'top-right' })
    },
  })

  return {
    create,
    bulkCreate,
    update,
    destroy,
    isLoading: create.isPending || bulkCreate.isPending || update.isPending || destroy.isPending,
  }
}
