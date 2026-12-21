"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { WorshipPlanResource } from "../../types";
import { AssignmentStatusBadge } from "../shared/worship-status-badge";
import { PlanAssignDialog } from "./plan-assign-dialog";

interface Props {
  plan: WorshipPlanResource;
  canManage: boolean;
  onRemove: (assignmentId: number) => void;
  isRemoving: boolean;
}

export function PlanTeamTab({ plan, canManage, onRemove, isRemoving }: Props) {
  const { t } = useTranslation();
  const [assignOpen, setAssignOpen] = useState(false);

  const grouped = useMemo(() => {
    const map = new Map<string, NonNullable<WorshipPlanResource["attributes"]["assignments"]>>();
    for (const a of plan.attributes.assignments ?? []) {
      const key = a.group_name?.trim() || "__other__";
      map.set(key, [...(map.get(key) ?? []), a]);
    }
    return Array.from(map.entries()).sort(([a], [b]) =>
      a === "__other__" ? 1 : b === "__other__" ? -1 : a.localeCompare(b),
    );
  }, [plan.attributes.assignments]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{t("worship.plans.tabs.team")}</CardTitle>
        {canManage && (
          <Button size="sm" onClick={() => setAssignOpen(true)}>
            <Plus className="mr-1.5 size-4" />{t("worship.plans.team.assign")}
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-5">
        {grouped.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{t("worship.plans.team.empty")}</p>
        ) : grouped.map(([section, items]) => (
          <div key={section} className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {section === "__other__" ? t("worship.common.others") : section}
            </p>
            <div className="divide-y rounded-lg border">
              {items.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={a.full_name} color={a.color ?? undefined} avatar={a.avatar_url ?? undefined} className="size-9" />
                    <div>
                      <p className="text-sm font-medium">{a.full_name}</p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span>{a.position_name}</span>
                        {a.leads_worship && <Badge variant="outline" className="text-[11px]">{t("worship.positions.leads_badge")}</Badge>}
                        {a.decline_reason && <span>· «{a.decline_reason}»</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <AssignmentStatusBadge status={a.status} />
                    {canManage && (
                      <Button variant="ghost" size="icon" disabled={isRemoving} aria-label={t("worship.common.remove")} onClick={() => onRemove(a.id)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
      <PlanAssignDialog open={assignOpen} planId={plan.id} churchId={plan.attributes.church_id} onClose={() => setAssignOpen(false)} />
    </Card>
  );
}
