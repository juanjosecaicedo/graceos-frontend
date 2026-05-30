import { qrCodesApi } from "@/modules/qr-codes/api-client/qr-codes"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { QrCodeResource, QrCodesCollection, CreateData, UpdateData } from "../types"
import { toast } from "sonner"

type MutationContext = { previousData: unknown }

export const useQrCodesMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<{ data: QrCodeResource }, ApiError, CreateData, MutationContext>({
    mutationFn: (data) => qrCodesApi.create(data),
    onMutate: async (): Promise<MutationContext> => {
      await queryClient.cancelQueries({ queryKey: ['qr-codes'] })
      const previousData = queryClient.getQueryData<QrCodesCollection>(['qr-codes', 'mine'])
      return { previousData }
    },
    onError: (error, _vars, context) => {
      if (context?.previousData) queryClient.setQueryData(['qr-codes', 'mine'], context.previousData)
      toast.error('Error al guardar el código QR', { position: 'top-right', description: error.message })
    },
    onSuccess: (_data, vars) => {
      toast.success(`Código QR "${vars.name}" guardado`, { position: 'top-right' })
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
      toast.error('Error al actualizar el código QR', { position: 'top-right', description: error.message })
    },
    onSuccess: (_data, vars) => {
      toast.success(`Código QR "${vars.name ?? ''}" actualizado`, { position: 'top-right' })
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
        (old: any) => {
          if (!old?.data) return old
          return { ...old, data: old.data.filter((item: QrCodeResource) => item.id !== String(id)) }
        }
      )
      return { previousData }
    },
    onError: (error, _id, context) => {
      if (context?.previousData) queryClient.setQueryData(['qr-codes', 'mine'], context.previousData)
      toast.error('Error al eliminar el código QR', { position: 'top-right', description: error.message })
    },
    onSuccess: () => {
      toast.success('Código QR eliminado', { position: 'top-right' })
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
