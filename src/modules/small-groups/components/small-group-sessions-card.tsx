"use client";

import { CalendarDays, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import {
  CreateSmallGroupSessionData,
  SmallGroupMemberSummary,
  SmallGroupSessionResource,
} from "../types";
import { SmallGroupSessionDialog } from "./small-group-session-dialog";

interface Props {
  sessions: SmallGroupSessionResource[];
  members: SmallGroupMemberSummary[];
  canManageSessions: boolean;
  isPending: boolean;
  onCreateSession: (data: CreateSmallGroupSessionData) => Promise<void>;
}

export function SmallGroupSessionsCard({
  sessions,
  members,
  canManageSessions,
  isPending,
  onCreateSession,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base">{t("small_groups.sessions.title")}</CardTitle>
        {canManageSessions && (
          <SmallGroupSessionDialog
            members={members}
            isPending={isPending}
            onSubmit={onCreateSession}
          />
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {sessions.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("small_groups.sessions.empty")}</p>
        ) : (
          sessions.map((s) => (
            <div key={s.id} className="rounded-lg border p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm">{s.attributes.topic}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" /> {s.attributes.date}
                </span>
              </div>
              {s.attributes.notes && (
                <p className="text-xs text-muted-foreground">{s.attributes.notes}</p>
              )}
              <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {t("small_groups.sessions.visitors_count")}: {s.attributes.visitors_count}
                </span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
