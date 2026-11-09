"use client";

import Link from "next/link";
import { Activity, ArrowRight, History } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Empty, EmptyMedia, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { useRecentActivities } from "@/hooks/queries/useStatistics";
import type { AuditLogResource } from "@/modules/audit-logs/types";
import { useTranslation } from "@/context/i18n-context";
import { RecentActivitiesSkeleton } from "./recent-activities-skeleton";
import { RecentActivityItem } from "./recent-activity-item";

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
                {t("dashboard.recent_activities.empty_title") || "Sin actividad reciente"}
              </EmptyTitle>
              <EmptyDescription className="text-xs">
                {t("dashboard.recent_activities.empty_desc") || "No hay registros de actividad auditados por el momento."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="relative flex flex-col gap-4 pl-1">
            {activities.map((activity, index) => (
              <RecentActivityItem
                key={activity.id}
                activity={activity}
                isLast={index === activities.length - 1}
              />
            ))}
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
