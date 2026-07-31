import { BackupFilters } from "@/modules/backups/types"

export const backupKeys = {
  all: ['backups'] as const,
  lists: () => ['backups', 'lists'] as const,
  list: (filters: BackupFilters) => ['backups', 'lists', filters] as const,
}
