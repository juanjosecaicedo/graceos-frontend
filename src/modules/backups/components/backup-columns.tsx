import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { CalendarClock, CheckCircle2, Database, DatabaseZap, Loader2, XCircle } from "lucide-react"
import { formatBytes } from "@/hooks/use-file-upload"
import type { BackupItem, BackupStatus, BackupType } from "@/modules/backups/types"

type TFunction = (key: string) => string

const getStatusConfig = (t: TFunction) => ({
  completed: { label: t("backups.status.completed"), icon: CheckCircle2, variant: "default" as const, color: "text-green-500" },
  pending: { label: t("backups.status.pending"), icon: Loader2, variant: "secondary" as const, color: "text-yellow-500 animate-spin" },
  failed: { label: t("backups.status.failed"), icon: XCircle, variant: "destructive" as const, color: "text-red-500" },
})

const getTypeConfig = (t: TFunction) => ({
  manual: { label: t("backups.type.manual"), icon: DatabaseZap },
  scheduled: { label: t("backups.type.scheduled"), icon: CalendarClock },
})

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("es-ES", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })

export const getBackupColumns = (t: TFunction): ColumnDef<BackupItem>[] => {
  const statusConfig = getStatusConfig(t)
  const typeConfig = getTypeConfig(t)

  return [
    {
      id: "filename",
      header: t("backups.columns.filename"),
      cell: ({ row }) => {
        return (
          <span className="flex items-center gap-2 text-primary">
            <Database />
            {row.original.filename}</span>
        )
      }
    },
    {
      id: "type",
      header: t("backups.columns.type"),
      cell: ({ row }) => {
        const type = row.original.type as BackupType
        const config = typeConfig[type]
        if (!config) return <span className="text-muted-foreground text-sm">{type}</span>
        const Icon = config.icon
        return (
          <Badge variant="outline" className="gap-1">
            <Icon className="h-3 w-3" />
            {config.label}
          </Badge>
        )
      },
    },
    {
      id: "status",
      header: t("backups.columns.status"),
      cell: ({ row }) => {
        const status = row.original.status as BackupStatus
        const config = statusConfig[status] ?? statusConfig.pending
        const Icon = config.icon
        return (
          <Badge variant={config.variant} className="gap-1">
            <Icon className={`h-3 w-3 ${config.color}`} />
            {config.label}
          </Badge>
        )
      },
    },
    {
      id: "size",
      header: t("backups.columns.size"),
      cell: ({ row }) => {
        const { size } = row.original
        return <span className="text-sm text-muted-foreground">{size ? formatBytes(size) : "—"}</span>
      },
    },
    {
      id: "created_at",
      header: t("backups.columns.created_at"),
      cell: ({ row }) => <span className="text-sm text-muted-foreground">{formatDateTime(row.original.created_at)}</span>,
    },
    {
      id: "completed_at",
      header: t("backups.columns.completed_at"),
      cell: ({ row }) => {
        const { completed_at } = row.original
        return (
          <span className="text-sm text-muted-foreground">
            {completed_at ? formatDateTime(completed_at) : "—"}
          </span>
        )
      },
    },
  ]
}
