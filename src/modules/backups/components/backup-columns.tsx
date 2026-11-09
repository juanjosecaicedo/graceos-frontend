import type { ColumnDef } from "@tanstack/react-table";
import { Database } from "lucide-react";
import { formatBytes } from "@/hooks/use-file-upload";
import type { BackupItem, BackupStatus, BackupType } from "@/modules/backups/types";
import { BackupTypeBadge, BackupStatusBadge } from "./backup-status-badge";

type TFunction = (key: string) => string;

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("es-ES", {
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });

export const getBackupColumns = (t: TFunction): ColumnDef<BackupItem>[] => [
  {
    id: "filename",
    header: t("backups.columns.filename"),
    cell: ({ row }) => (
      <span className="flex items-center gap-2 text-primary">
        <Database />
        {row.original.filename}
      </span>
    ),
  },
  {
    id: "type",
    header: t("backups.columns.type"),
    cell: ({ row }) => <BackupTypeBadge type={row.original.type as BackupType} t={t} />,
  },
  {
    id: "status",
    header: t("backups.columns.status"),
    cell: ({ row }) => <BackupStatusBadge status={row.original.status as BackupStatus} t={t} />,
  },
  {
    id: "size",
    header: t("backups.columns.size"),
    cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.size ? formatBytes(row.original.size) : "—"}</span>,
  },
  {
    id: "created_at",
    header: t("backups.columns.created_at"),
    cell: ({ row }) => <span className="text-sm text-muted-foreground">{formatDateTime(row.original.created_at)}</span>,
  },
  {
    id: "completed_at",
    header: t("backups.columns.completed_at"),
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {row.original.completed_at ? formatDateTime(row.original.completed_at) : "—"}
      </span>
    ),
  },
];
