"use client";

import { Clock, Plus, Pencil, Trash2, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { AuditLogResource } from "../types";

function getActivityBadge(action: string, t: (key: string) => string) {
  switch (action) {
    case "CREATED":
      return (
        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 text-[10px] font-medium px-1.5 py-0">
          <Plus className="mr-1 size-3" />{t("recent_activities.action.CREATED") || "Creado"}
        </Badge>
      );
    case "UPDATED":
      return (
        <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20 text-[10px] font-medium px-1.5 py-0">
          <Pencil className="mr-1 size-3" />{t("recent_activities.action.UPDATED") || "Actualizado"}
        </Badge>
      );
    case "DELETED":
      return (
        <Badge variant="secondary" className="bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20 text-[10px] font-medium px-1.5 py-0">
          <Trash2 className="mr-1 size-3" />{t("recent_activities.action.DELETED") || "Eliminado"}
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="text-[10px] font-medium px-1.5 py-0">
          <FileText className="mr-1 size-3" />{action}
        </Badge>
      );
  }
}

interface Props {
  activity: AuditLogResource;
  isLast: boolean;
}

export function RecentActivityItem({ activity, isLast }: Props) {
  const { t } = useTranslation();
  const { action, label, user, user_id, created_at, metadata } = activity.attributes;
  const userName = user?.data?.attributes?.name || (user_id ? `${t("audit_logs.user_label") || "Usuario"} #${user_id}` : t("audit_logs.system_label") || "Sistema");
  const userAvatar = user?.data?.attributes?.avatar;
  const metaName = metadata?.name as string | undefined;

  return (
    <div className="relative flex items-start gap-3.5 group">
      {!isLast && <span className="absolute left-4 top-8 -bottom-4 w-px bg-border/60" />}
      <UserAvatar
        name={userName}
        avatar={userAvatar}
        className="size-8 rounded-full border border-background shadow-2xs shrink-0 z-10"
        initialsClassName="text-white"
      />
      <div className="flex flex-1 flex-col gap-1 min-w-0 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {getActivityBadge(action, t)}
          <span className="text-xs font-semibold text-foreground truncate">{label}</span>
          {metaName && <span className="text-xs text-muted-foreground truncate font-normal">• {metaName}</span>}
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="truncate">
            {t("dashboard.recent_activities.by")}{" "}
            <strong className="font-medium text-foreground/80">{userName}</strong>
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <Clock className="size-3 text-muted-foreground/60" />
            <span>{created_at}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

