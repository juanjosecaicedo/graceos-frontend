'use client'

import { useTranslation } from "@/context/i18n-context"
import { useAuth } from "@/context/auth-context"
import { PERMISSIONS } from "@/lib/permissions"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/data-table"
import { DatabaseBackup, Download, Loader2 } from "lucide-react"
import { useBackups } from "@/modules/backups/hooks/useBackups"
import { useBackupsMutations } from "@/modules/backups/hooks/useBackupsMutations"
import { getBackupColumns } from "@/modules/backups/components/backup-columns"
import { backupsApi } from "@/modules/backups/api-client/backups"
import type { BackupItem } from "@/modules/backups/types"

const BACKUPS_TABLE_SCHEMA = {} as const

export default function BackupsContent() {
  const { t } = useTranslation()
  const { permissions } = useAuth()

  const canCreate = permissions.includes(PERMISSIONS.BACKUPS.CREATE)
  const canDelete = permissions.includes(PERMISSIONS.BACKUPS.DELETE)

  const urlState = useTableUrlState({ schema: BACKUPS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 })

  const { data, isFetching: loading, refetch } = useBackups({ page: urlState.page, per_page: urlState.perPage })
  const { createBackup, deleteBackup } = useBackupsMutations()

  const backups = data?.data ?? []
  const total = data?.meta?.total ?? 0

  const columns = getBackupColumns(t)

  return (
    <DataTable
      columns={columns}
      data={backups}
      loading={loading}
      onRefresh={refetch}
      onDelete={canDelete ? (id) => deleteBackup.mutate(id) : undefined}
      showConfirmOnDelete
      deleteConfirmTitle={t("backups.delete.confirm_title")}
      deleteConfirmDescription={t("backups.delete.confirm_description")}
      deleteConfirmButtonText={t("backups.delete.confirm_button")}
      deleteCancelButtonText={t("backups.delete.cancel_button")}
      enableSearch={false}
      enableSelection={false}
      enableSorting={false}
      emptyMessage={t("backups.table.empty")}
      onResetFilters={urlState.resetFilters}
      pagination={{
        page: urlState.page,
        pageSize: urlState.perPage,
        total,
        onPageChange: urlState.setPage,
        onPageSizeChange: urlState.setPageSize,
      }}
      actions={(item: BackupItem) =>
        item.status === "completed" ? (
          <Button variant="ghost" size="sm" asChild aria-label={t("backups.actions.download")}>
            <a href={backupsApi.getDownloadUrl(item.id)} target="_blank" rel="noopener noreferrer">
              <Download className="h-4 w-4" />
            </a>
          </Button>
        ) : null
      }
      toolbar={
        canCreate ? (
          <Button onClick={() => createBackup.mutate()} disabled={createBackup.isPending}>
            {createBackup.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <DatabaseBackup className="mr-2 h-4 w-4" />
            )}
            {createBackup.isPending ? t("backups.actions.creating") : t("backups.actions.create")}
          </Button>
        ) : undefined
      }
    />
  )
}
