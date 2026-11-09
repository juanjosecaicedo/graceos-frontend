"use client";

import { CalendarClock, CheckCircle2, DatabaseZap, Loader2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BackupStatus, BackupType } from "../types";

type TFunction = (key: string) => string;

export function BackupTypeBadge({ type, t }: { type: BackupType; t: TFunction }) {
  if (type === "manual") {
    return (
      <Badge variant="outline" className="gap-1">
        <DatabaseZap className="h-3 w-3" />
        {t("backups.type.manual")}
      </Badge>
    );
  }
  if (type === "scheduled") {
    return (
      <Badge variant="outline" className="gap-1">
        <CalendarClock className="h-3 w-3" />
        {t("backups.type.scheduled")}
      </Badge>
    );
  }
  return <span className="text-muted-foreground text-sm">{type}</span>;
}

export function BackupStatusBadge({ status, t }: { status: BackupStatus; t: TFunction }) {
  if (status === "completed") {
    return (
      <Badge variant="default" className="gap-1">
        <CheckCircle2 className="h-3 w-3 text-green-500" />
        {t("backups.status.completed")}
      </Badge>
    );
  }
  if (status === "failed") {
    return (
      <Badge variant="destructive" className="gap-1">
        <XCircle className="h-3 w-3 text-red-500" />
        {t("backups.status.failed")}
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <Loader2 className="h-3 w-3 text-yellow-500 animate-spin" />
      {t("backups.status.pending")}
    </Badge>
  );
}

