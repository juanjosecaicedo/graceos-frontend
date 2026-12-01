"use client";

import { useState } from "react";
import { Bell, Pencil, Plus, Trash2 } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipReminderRuleMutations } from "../../hooks/useWorshipReminderRuleMutations";
import { WorshipReminderRuleResource, WorshipTemplateResource } from "../../types";
import { ReminderRuleDialog } from "./reminder-rule-dialog";

interface Props {
  churchId: number;
  rules: WorshipReminderRuleResource[];
  templates: WorshipTemplateResource[];
  canManage: boolean;
}

export function ReminderRulesCard({ churchId, rules, templates, canManage }: Props) {
  const { t } = useTranslation();
  const { createReminderRule, updateReminderRule, deleteReminderRule } = useWorshipReminderRuleMutations(churchId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WorshipReminderRuleResource | null>(null);
  const [toDelete, setToDelete] = useState<WorshipReminderRuleResource | null>(null);

  const templateName = (id: number | null) =>
    id ? templates.find((tpl) => Number(tpl.id) === id)?.attributes.name ?? `#${id}` : t("worship.reminders.all_plans");

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{t("worship.reminders.title")}</CardTitle>
        {canManage && (
          <Button size="sm" variant="outline" onClick={() => { setEditing(null); setDialogOpen(true); }}>
            <Plus className="mr-1.5 size-4" />{t("worship.reminders.actions.new")}
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {rules.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{t("worship.reminders.empty")}</p>
        ) : rules.map((r) => {
          const a = r.attributes;
          return (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <Bell className="size-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">
                    {a.days_before === 0 ? t("worship.reminders.same_day") : t("worship.reminders.days_label", { days: a.days_before })} · {a.time.slice(0, 5)} · {t(`worship.reminders.audiences.${a.audience}`)}
                  </p>
                  <p className="text-xs text-muted-foreground">{templateName(a.worship_template_id)}</p>
                </div>
              </div>
              {canManage && (
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditing(r); setDialogOpen(true); }}><Pencil className="size-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setToDelete(r)}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
      <ReminderRuleDialog
        open={dialogOpen} rule={editing} templates={templates}
        isSaving={createReminderRule.isPending || updateReminderRule.isPending}
        onClose={() => setDialogOpen(false)}
        onSave={async (payload) => {
          if (editing) await updateReminderRule.mutateAsync({ id: editing.id, payload });
          else await createReminderRule.mutateAsync(payload);
        }}
      />
      <AlertConfirm
        open={Boolean(toDelete)} title={t("worship.reminders.delete.title")} message={t("worship.reminders.delete.message")}
        confirmText={t("worship.common.delete")} cancelText={t("worship.common.cancel")}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => { if (toDelete) await deleteReminderRule.mutateAsync(toDelete.id); setToDelete(null); }}
      />
    </Card>
  );
}
