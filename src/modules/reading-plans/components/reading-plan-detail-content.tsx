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
import { ReadingPlanResource } from "../types";
import { useReadingPlansMutations } from "../hooks/useReadingPlansMutations";
import { ReadingPlanForm } from "./reading-plan-form";
import { ReadingPlanDayDialog } from "./reading-plan-day-dialog";

export function ReadingPlanDetailContent({ plan }: { plan: ReadingPlanResource }) {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();
  const [isEditing, setIsEditing] = useState(false);

  const canEdit = hasPermission(PERMISSIONS.READING_PLANS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.READING_PLANS.DELETE);
  const { update, destroy, addDay, removeDay } = useReadingPlansMutations();

  const attrs = plan.attributes;
  const days = attrs.days ?? [];

  if (isEditing) {
    return (
      <Card>
        <CardHeader><CardTitle>{t("reading_plans.detail.edit_title")}</CardTitle></CardHeader>
        <CardContent>
          <ReadingPlanForm initialData={plan} isPending={update.isPending} onCancel={() => setIsEditing(false)}
            onSubmit={async (d) => { await update.mutateAsync({ id: plan.id, ...d }); setIsEditing(false); }} />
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
              <Badge variant={attrs.is_published ? "default" : "secondary"}>{attrs.is_published ? t("reading_plans.status.published") : t("reading_plans.status.draft")}</Badge>
              <Badge variant="outline">{t(`reading_plans.categories.${attrs.category}`)}</Badge>
              <Badge variant="outline">{attrs.duration_days} {t("reading_plans.columns.days_unit")}</Badge>
            </div>
            <CardTitle>{attrs.title}</CardTitle>
            {attrs.description && <p className="text-sm text-muted-foreground">{attrs.description}</p>}
          </div>
          <div className="flex items-center gap-2">
            {canEdit && <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}><Edit className="h-4 w-4 mr-1" />{t("common.edit")}</Button>}
            {canDelete && <Button variant="destructive" size="sm" onClick={async () => { await destroy.mutateAsync(plan.id); router.push(`/${locale}/reading-plans`); }}><Trash2 className="h-4 w-4 mr-1" />{t("common.delete")}</Button>}
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">{t("reading_plans.days.title")}</CardTitle>
          {canEdit && <ReadingPlanDayDialog nextDayNumber={days.length + 1} isPending={addDay.isPending} onSubmit={async (d) => { await addDay.mutateAsync({ planId: plan.id, ...d }); }} />}
        </CardHeader>
        <CardContent className="space-y-3">
          {days.length === 0 ? (
            <p className="text-xs text-muted-foreground">{t("reading_plans.days.empty")}</p>
          ) : (
            days.map((d) => (
              <div key={d.id} className="rounded-lg border p-3 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{t("reading_plans.days.day_prefix")} {d.attributes.day_number}</Badge>
                    <span className="font-medium text-sm">{d.attributes.title}</span>
                    <span className="text-xs text-primary font-medium">{d.attributes.scripture_reference}</span>
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-pre-wrap">{d.attributes.devotional_content}</p>
                </div>
                {canEdit && (
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive shrink-0" disabled={removeDay.isPending} onClick={() => removeDay.mutate({ planId: plan.id, dayId: d.id })}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
