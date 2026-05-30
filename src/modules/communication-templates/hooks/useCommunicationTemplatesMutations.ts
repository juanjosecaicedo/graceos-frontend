import { useQueryClient, useMutation } from "@tanstack/react-query"
import { communicationTemplatesApi } from "../api-client/communicationTemplates"
import { CommunicationTemplateResource, CreateData, UpdateData } from "../types"
import { ApiError } from "@/types/Api"
import { toast } from "sonner"

export const useCommunicationTemplatesMutations = () => {
  const queryClient = useQueryClient()

  const create = useMutation<{ data: CommunicationTemplateResource }, ApiError, CreateData>({
    mutationFn: (data) => communicationTemplatesApi.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['communication-templates', 'list'] })
      toast.success('Plantilla creada', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al crear la plantilla', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const update = useMutation<{ data: CommunicationTemplateResource }, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }) => communicationTemplatesApi.update(id, data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['communication-templates', 'list'] })
      toast.success('Plantilla actualizada', { position: 'top-right' })
    },
    onError: (error) => {
      toast.error('Error al actualizar la plantilla', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => communicationTemplatesApi.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['communication-templates', 'list'] })
      toast.success('Plantilla eliminada', {
        position: 'top-right',
        description: 'La plantilla ha sido eliminada.',
      })
    },
    onError: (error) => {
      toast.error('Error al eliminar la plantilla', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  }
}
