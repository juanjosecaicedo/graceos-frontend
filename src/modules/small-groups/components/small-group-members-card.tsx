"use client";

import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { SmallGroupMemberSummary } from "../types";

interface Props {
  members: SmallGroupMemberSummary[];
  canEdit: boolean;
  isMutating: boolean;
  onApprove: (memberId: number) => void;
  onReject: (memberId: number) => void;
}

export function SmallGroupMembersCard({
  members,
  canEdit,
  isMutating,
  onApprove,
  onReject,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{t("small_groups.detail.members_title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {members.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("small_groups.detail.members_empty")}</p>
        ) : (
          members.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-2 rounded-lg border p-2.5">
              <div>
                <p className="text-sm font-medium">{m.full_name || `#${m.member_id}`}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant="outline" className="text-[10px]">{t(`small_groups.roles.${m.role}`)}</Badge>
                  <Badge variant={m.status === "active" ? "default" : "secondary"} className="text-[10px]">
                    {t(`small_groups.member_status.${m.status}`)}
                  </Badge>
                </div>
              </div>
              {canEdit && m.status === "pending" && (
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-emerald-600" disabled={isMutating} onClick={() => onApprove(m.member_id)}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" disabled={isMutating} onClick={() => onReject(m.member_id)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
