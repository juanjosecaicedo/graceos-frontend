"use client";

import { Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import type { ApiResource } from "@/types/Api";
import type { DailyVerseStatusLogAttributes } from "../types";

interface Props {
  logs: ApiResource<DailyVerseStatusLogAttributes>[];
}

export function AssignmentStatusTimeline({ logs }: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="size-4" />
          {t("daily_verse.detail.status_history")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {logs.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t("daily_verse.detail.no_logs")}
          </p>
        )}
        {logs.map((log) => {
          const a = log.attributes;
          const actorName =
            a.changed_by_user_name ||
            a.changed_by_member_name ||
            t(`daily_verse.actor_types.${a.actor_type}`);

          return (
            <div
              key={log.id}
              className="border-l-2 border-primary/40 pl-3 py-1 space-y-0.5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">
                  {a.from_status
                    ? `${t(`daily_verse.statuses.${a.from_status}`)} → ${t(`daily_verse.statuses.${a.to_status}`)}`
                    : t(`daily_verse.statuses.${a.to_status}`)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(a.created_at).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{actorName}</p>
              {a.reason && (
                <p className="text-xs italic text-foreground/80">{a.reason}</p>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

