"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SmallGroupResource } from "../types";
import { useSmallGroupSessions } from "../hooks/useSmallGroupsQueries";
import { useSmallGroupsMutations } from "../hooks/useSmallGroupsMutations";
import { SmallGroupForm } from "./small-group-form";
import { SmallGroupMembersCard } from "./small-group-members-card";
import { SmallGroupSessionsCard } from "./small-group-sessions-card";

export function SmallGroupDetailContent({ group }: { group: SmallGroupResource }) {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();
  const [isEditing, setIsEditing] = useState(false);

  const canEdit = hasPermission(PERMISSIONS.SMALL_GROUPS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.SMALL_GROUPS.DELETE);
  const canManageSessions = hasPermission(PERMISSIONS.SMALL_GROUPS.MANAGE_SESSIONS);

  const { data: sessionsData } = useSmallGroupSessions(group.id);
  const { update, destroy, approveMember, rejectMember, createSession, isLoading } = useSmallGroupsMutations();

  const attrs = group.attributes;
  const members = attrs.members ?? [];
  const sessions = sessionsData?.data ?? attrs.recent_sessions ?? [];

  if (isEditing) {
    return (
      <Card>
        <CardHeader><CardTitle>{t("small_groups.detail.edit_title")}</CardTitle></CardHeader>
        <CardContent>
          <SmallGroupForm initialData={group} isPending={update.isPending} onCancel={() => setIsEditing(false)}
            onSubmit={async (d) => { await update.mutateAsync({ id: group.id, ...d }); setIsEditing(false); }} />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant={attrs.status === "active" ? "default" : "secondary"}>{t(`small_groups.status.${attrs.status}`)}</Badge>
              <Badge variant="outline">{t(`small_groups.categories.${attrs.category || "general"}`)}</Badge>
            </div>
            <CardTitle>{attrs.name}</CardTitle>
            {attrs.description && <p className="text-sm text-muted-foreground">{attrs.description}</p>}
          </div>
          <div className="flex items-center gap-2">
            {canEdit && <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}><Edit className="h-4 w-4 mr-1" />{t("common.edit")}</Button>}
            {canDelete && <Button variant="destructive" size="sm" onClick={async () => { await destroy.mutateAsync(group.id); router.push(`/${locale}/small-groups`); }}><Trash2 className="h-4 w-4 mr-1" />{t("common.delete")}</Button>}
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div><span className="text-muted-foreground">{t("small_groups.columns.leader")}: </span><span className="font-medium">{attrs.leader_member?.full_name ?? "—"}</span></div>
          <div><span className="text-muted-foreground">{t("small_groups.columns.schedule")}: </span><span className="font-medium">{attrs.meeting_day ? t(`small_groups.days.${attrs.meeting_day}`) : "—"} {attrs.meeting_time || ""}</span></div>
          <div><span className="text-muted-foreground">{t("small_groups.form.address_label")}: </span><span className="font-medium">{attrs.address ?? "—"}</span></div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SmallGroupMembersCard members={members} canEdit={canEdit} isMutating={isLoading}
          onApprove={(memberId) => approveMember.mutate({ groupId: group.id, memberId })}
          onReject={(memberId) => rejectMember.mutate({ groupId: group.id, memberId })} />
        <SmallGroupSessionsCard sessions={sessions} members={members} canManageSessions={canManageSessions} isPending={createSession.isPending}
          onCreateSession={async (data) => { await createSession.mutateAsync({ groupId: group.id, ...data }); }} />
      </div>
    </div>
  );
}
