import { qrCodesApi } from "@/modules/qr-codes/api-client/qr-codes"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { QrCodeResource, QrCodesCollection, CreateData, UpdateData } from "../types"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"

type MutationContext = { previousData: unknown }

export const useQrCodesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: QrCodeResource }, ApiError, CreateData, MutationContext>({
    mutationFn: (data) => qrCodesApi.create(data),
    onMutate: async (): Promise<MutationContext> => {
      await queryClient.cancelQueries({ queryKey: ['qr-codes'] })
      const previousData = queryClient.getQueryData<QrCodesCollection>(['qr-codes', 'mine'])
      return { previousData }
    },
    onError: (error, _vars, context) => {
      if (context?.previousData) queryClient.setQueryData(['qr-codes', 'mine'], context.previousData)
      toast.error(t("qr-codes.messages.save_error"), { position: 'top-right', description: error.message })
    },
    onSuccess: (_data, vars) => {
      toast.success(t("qr-codes.messages.save_success", { name: vars.name }), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['qr-codes'] })
    },
  })

  const update = useMutation<{ data: QrCodeResource }, ApiError, UpdateData, MutationContext>({
    mutationFn: ({ id, ...data }: UpdateData) => qrCodesApi.update(id, data),
    onMutate: async (): Promise<MutationContext> => {
      await queryClient.cancelQueries({ queryKey: ['qr-codes'] })
      const previousData = queryClient.getQueryData<QrCodesCollection>(['qr-codes', 'mine'])
      return { previousData }
    },
    onError: (error, _vars, context) => {
      if (context?.previousData) queryClient.setQueryData(['qr-codes', 'mine'], context.previousData)
      toast.error(t("qr-codes.messages.update_error"), { position: 'top-right', description: error.message })
    },
    onSuccess: (_data, vars) => {
      toast.success(t("qr-codes.messages.update_success", { name: vars.name ?? '' }), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['qr-codes'] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number, MutationContext>({
    mutationFn: (id) => qrCodesApi.delete(id),
    onMutate: async (id): Promise<MutationContext> => {
      await queryClient.cancelQueries({ queryKey: ['qr-codes'] })
      const previousData = queryClient.getQueryData<QrCodesCollection>(['qr-codes', 'mine'])
      queryClient.setQueriesData(
        { queryKey: ['qr-codes', 'mine'], exact: false },
        (old: QrCodesCollection | undefined) => {
          if (!old?.data) return old
          return { ...old, data: old.data.filter((item: QrCodeResource) => item.id !== String(id)) }
        }
      )
      return { previousData }
    },
    onError: (error, _id, context) => {
      if (context?.previousData) queryClient.setQueryData(['qr-codes', 'mine'], context.previousData)
      toast.error(t("qr-codes.messages.delete_error"), { position: 'top-right', description: error.message })
    },
    onSuccess: () => {
      toast.success(t("qr-codes.messages.delete_success"), { position: 'top-right' })
      queryClient.invalidateQueries({ queryKey: ['qr-codes'] })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
