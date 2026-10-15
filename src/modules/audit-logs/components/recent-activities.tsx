import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Activity,
  FileText,
  Pencil,
  Plus,
  Trash2,
  ArrowRight,
  Clock,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import Link from "next/link";
import { useRecentActivities } from "@/hooks/queries/useStatistics";
import type { AuditLogResource } from "@/modules/audit-logs/types";
import { useTranslation } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";

function getActionBadge(action: string, t: (key: string) => string) {
  switch (action) {
    case "CREATED":
      return (
        <Badge
          variant="secondary"
          className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 text-[10px] font-medium px-1.5 py-0"
        >
          <Plus className="mr-1 size-3" />
          {t("recent_activities.action.CREATED") || "Creado"}
        </Badge>
      );
    case "UPDATED":
      return (
        <Badge
          variant="secondary"
          className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20 text-[10px] font-medium px-1.5 py-0"
        >
          <Pencil className="mr-1 size-3" />
          {t("recent_activities.action.UPDATED") || "Actualizado"}
        </Badge>
      );
    case "DELETED":
      return (
        <Badge
          variant="secondary"
          className="bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20 text-[10px] font-medium px-1.5 py-0"
        >
          <Trash2 className="mr-1 size-3" />
          {t("recent_activities.action.DELETED") || "Eliminado"}
        </Badge>
      );
    default:
      return (
        <Badge
          variant="outline"
          className="text-[10px] font-medium px-1.5 py-0"
        >
          <FileText className="mr-1 size-3" />
          {action}
        </Badge>
      );
  }
}

function RecentActivitiesSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-start gap-3">
          <Skeleton className="size-8 rounded-full shrink-0" />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-4 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3 w-32 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RecentActivities() {
  const { t, locale } = useTranslation();
  const { data, isLoading } = useRecentActivities();
  const activities: AuditLogResource[] = data?.data || [];

  return (
    <Card className="border-border/60 shadow-xs flex flex-col justify-between">
      <CardHeader className="pb-3 border-b bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Activity className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold tracking-tight">
                {t("dashboard.recent_activities.title")}
              </CardTitle>
              <CardDescription className="text-xs">
                {t("dashboard.recent_activities.description")}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 flex-1">
        {isLoading ? (
          <RecentActivitiesSkeleton />
        ) : activities.length === 0 ? (
          <Empty className="py-8 border border-dashed rounded-xl">
            <EmptyMedia variant="icon">
              <History className="size-5 text-muted-foreground" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle className="text-sm font-medium">
                Sin actividad reciente
              </EmptyTitle>
              <EmptyDescription className="text-xs">
                No hay registros de actividad auditados por el momento.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="relative flex flex-col gap-4 pl-1">
            {activities.map((activity, index) => {
              const { action, label, user, user_id, created_at, metadata } =
                activity.attributes;

              const userName =
                user?.data?.attributes?.name ||
                (user_id ? `Usuario #${user_id}` : "Sistema");
              const userAvatar = user?.data?.attributes?.avatar;
              const metaName = metadata?.name as string | undefined;

              return (
                <div
                  key={activity.id}
                  className="relative flex items-start gap-3.5 group"
                >
                  {index < activities.length - 1 && (
                    <span className="absolute left-4 top-8 -bottom-4 w-px bg-border/60" />
                  )}

                  <UserAvatar
                    name={userName}
                    avatar={userAvatar}
                    className="size-8 rounded-full border border-background shadow-2xs shrink-0 z-10"
                    initialsClassName="text-white"
                  />

                  <div className="flex flex-1 flex-col gap-1 min-w-0 pt-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {getActionBadge(action, t)}
                      <span className="text-xs font-semibold text-foreground truncate">
                        {label}
                      </span>
                      {metaName && (
                        <span className="text-xs text-muted-foreground truncate font-normal">
                          • {metaName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="truncate">
                        {t("dashboard.recent_activities.by")}{" "}
                        <strong className="font-medium text-foreground/80">
                          {userName}
                        </strong>
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <Clock className="size-3 text-muted-foreground/60" />
                        <span>{created_at}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      <div className="p-3 border-t bg-muted/10">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="w-full justify-between h-8 text-xs font-medium text-primary hover:text-primary hover:bg-primary/5"
        >
          <Link href={`/${locale}/audit-logs`}>
            <span>{t("dashboard.recent_activities.view_more")}</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>
    </Card>
  );
}
