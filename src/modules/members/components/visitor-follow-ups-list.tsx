"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AtSign, Calendar, Home, MessageCircle, Pencil, PhoneCall, Trash2, UserCheck, Users } from "lucide-react";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import type { FollowUpMethod, FollowUpOutcome, VisitorFollowUpResource } from "@/modules/members/types/members";

const methodIcons: Record<FollowUpMethod, React.ReactNode> = {
  phone_call: <PhoneCall className="h-3.5 w-3.5" />,
  whatsapp: <MessageCircle className="h-3.5 w-3.5" />,
  visit: <Home className="h-3.5 w-3.5" />,
  email: <AtSign className="h-3.5 w-3.5" />,
  in_person: <Users className="h-3.5 w-3.5" />,
};

const outcomeVariants: Record<FollowUpOutcome, "default" | "secondary" | "destructive" | "outline"> = {
  no_answer: "outline",
  interested: "default",
  not_interested: "destructive",
  will_return: "secondary",
  converted: "default",
};

export function VisitorFollowUpsList({
  followUps,
  isLoading,
  isDeleting,
  onEdit,
  onDelete,
}: {
  followUps: VisitorFollowUpResource[];
  isLoading: boolean;
  isDeleting: boolean;
  onEdit: (item: VisitorFollowUpResource) => void;
  onDelete: (id: string | number) => void;
}) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission(PERMISSIONS.MEMBERS.EDIT);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{t("members.visitors.follow_ups.title")}</span>
          <Badge variant="outline">{followUps.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
        ) : followUps.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">{t("members.visitors.follow_ups.messages.empty")}</p>
        ) : (
          <div className="space-y-3">
            {followUps.map((followUp) => {
              const attrs = followUp.attributes;
              return (
                <div key={followUp.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 text-sm font-medium">{methodIcons[attrs.method]}<span>{t(`members.visitors.follow_ups.method.${attrs.method}`)}</span></div>
                      <Badge variant={outcomeVariants[attrs.outcome]}>{t(`members.visitors.follow_ups.outcome.${attrs.outcome}`)}</Badge>
                    </div>
                    {canEdit && (
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => onEdit(followUp)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => onDelete(followUp.id)} disabled={isDeleting}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1"><Calendar className="h-3 w-3" /><span>{attrs.followup_date}</span></div>
                    {attrs.followed_by_member?.full_name && <div className="flex items-center gap-1"><UserCheck className="h-3 w-3" /><span>{attrs.followed_by_member.full_name}</span></div>}
                    {attrs.next_followup_date && <div className="flex items-center gap-1"><Calendar className="h-3 w-3" /><span>{t("members.visitors.follow_ups.next")}: {attrs.next_followup_date}</span></div>}
                  </div>
                  {attrs.notes && <p className="text-sm text-muted-foreground">{attrs.notes}</p>}
                  <p className="text-xs text-muted-foreground">{attrs.created_at}</p>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

