"use client";

import { Badge } from "@/components/ui/badge";

export function getActionBadge(action: string, t: (key: string) => string) {
  switch (action.toUpperCase()) {
    case "CREATED":
    case "CREATE":
      return (
        <Badge
          variant="default"
          className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
        >
          {t("audit_logs.badge.created") || "CREÓ"}
        </Badge>
      );
    case "UPDATED":
    case "UPDATE":
    case "EDIT":
      return (
        <Badge
          variant="secondary"
          className="bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30 hover:bg-blue-500/25"
        >
          {t("audit_logs.badge.updated") || "ACTUALIZÓ"}
        </Badge>
      );
    case "DELETED":
    case "DELETE":
    case "DESTROY":
      return (
        <Badge
          variant="destructive"
          className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/25"
        >
          {t("audit_logs.badge.deleted") || "ELIMINÓ"}
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="font-mono text-xs">
          {action}
        </Badge>
      );
  }
}

