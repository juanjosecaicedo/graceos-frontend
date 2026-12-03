import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"
import { backupsApi } from "@/modules/backups/api-client/backups"
import { backupKeys } from "@/modules/backups/types/backup-keys"
import { ApiError } from "@/types/Api"
import { BackupCreateResponse, BackupItem, BackupsCollection } from "@/modules/backups/types"

type DeleteBackupContext = { previousLists: unknown }

export const useBackupsMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const createBackup = useMutation<BackupCreateResponse, ApiError>({
    mutationFn: () => backupsApi.create(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: backupKeys.lists() })
      toast.success(t('backups.messages.create_success'), {
        description: t('backups.messages.create_success_desc'),
        position: 'top-right',
      })
    },
    onError: (error) => {
      toast.error(t('backups.messages.create_error'), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  const deleteBackup = useMutation<void, ApiError, number | string, DeleteBackupContext>({
    mutationFn: (id) => backupsApi.delete(id),
    onMutate: async (id): Promise<DeleteBackupContext> => {
      await queryClient.cancelQueries({ queryKey: backupKeys.lists() })
      const previousLists = queryClient.getQueryData(backupKeys.lists())

      queryClient.setQueriesData(
        { queryKey: backupKeys.lists(), exact: false },
        (oldData: BackupsCollection | undefined) => {
          if (!oldData?.data) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((item: BackupItem) => item.id !== Number(id)),
            meta: { ...oldData.meta, total: Math.max((oldData.meta?.total || 1) - 1, 0) },
          }
        }
      )

      return { previousLists }
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(backupKeys.lists(), context.previousLists)
      }
      toast.error(t('backups.messages.delete_error'), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: backupKeys.lists() })
      toast.success(t('backups.messages.delete_success'), {
        position: 'top-right',
      })
    },
  })

  return { createBackup, deleteBackup }
}
