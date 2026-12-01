import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ApiError } from "@/types/Api"
import { backupsApi } from "@/modules/backups/api-client/backups"
import { backupKeys } from "@/modules/backups/types/backup-keys"
import { BackupFilters, BackupsCollection } from "@/modules/backups/types"

const PENDING_STATUSES = ['pending']

export const useBackups = (
  filters: BackupFilters,
  options?: Omit<UseQueryOptions<BackupsCollection, ApiError>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: backupKeys.list(filters),
    queryFn: () => backupsApi.index(filters),
    meta: {
      tags: ['backups', 'lists'],
      errorMessage: 'Error al cargar los backups',
    },
    // Mientras haya un backup pendiente/en proceso, refresca la lista automáticamente.
    refetchInterval: (query) => {
      const hasPending = query.state.data?.data.some((item) => PENDING_STATUSES.includes(item.status))
      return hasPending ? 5000 : false
    },
    ...options,
  })
}
