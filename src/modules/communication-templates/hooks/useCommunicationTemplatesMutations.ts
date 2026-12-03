import { useQueryClient, useMutation } from "@tanstack/react-query"
import { communicationTemplatesApi } from "../api-client/communicationTemplates"
import { CommunicationTemplateResource, CreateData, UpdateData } from "../types"
import { ApiError } from "@/types/Api"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"

export const useCommunicationTemplatesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: CommunicationTemplateResource }, ApiError, CreateData>({
    mutationFn: (data) => communicationTemplatesApi.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['communication-templates', 'list'] })
      toast.success(t("communication-templates.messages.create_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("communication-templates.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const update = useMutation<{ data: CommunicationTemplateResource }, ApiError, UpdateData>({
    mutationFn: ({ id, ...data }) => communicationTemplatesApi.update(id, data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['communication-templates', 'list'] })
      toast.success(t("communication-templates.messages.update_success"), { position: 'top-right' })
    },
    onError: (error) => {
      toast.error(t("communication-templates.messages.update_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => communicationTemplatesApi.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['communication-templates', 'list'] })
      toast.success(t("communication-templates.messages.delete_success"), {
        position: 'top-right',
        description: t("communication-templates.messages.delete_success_desc"),
      })
    },
    onError: (error) => {
      toast.error(t("communication-templates.messages.delete_error"), {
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
