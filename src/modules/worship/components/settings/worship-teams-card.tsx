"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Users } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useAvailableWorshipTeams, useWorshipTeams } from "../../hooks/useWorshipSettings";
import { useWorshipSettingsMutations } from "../../hooks/useWorshipSettingsMutations";
import { WorshipTeamResource } from "../../types";
import { createAddTeamSchema } from "../../validations";

interface Props { churchId: number; canManage: boolean; }

export function WorshipTeamsCard({ churchId, canManage }: Props) {
  const { t } = useTranslation();
  const { data: teamsData } = useWorshipTeams(churchId);
  const { data: availableData } = useAvailableWorshipTeams(churchId, canManage);
  const { addTeam, removeTeam } = useWorshipSettingsMutations(churchId);
  const [toRemove, setToRemove] = useState<WorshipTeamResource | null>(null);
  const teams = teamsData?.data ?? [];
  const available = availableData?.data ?? [];
  const form = useForm({
    resolver: zodResolver(createAddTeamSchema(t)),
    defaultValues: { team_id: "" },
  });

  const handleAdd = form.handleSubmit(async (vals) => {
    await addTeam.mutateAsync(Number(vals.team_id));
    form.reset({ team_id: "" });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("worship.settings.teams.title")}</CardTitle>
        <CardDescription>{t("worship.settings.teams.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {canManage && (
          <form onSubmit={handleAdd} className="flex flex-wrap items-start gap-2">
            <Controller name="team_id" control={form.control} render={({ field, fieldState }) => (
              <Field className="flex-1 min-w-[200px]" data-invalid={fieldState.invalid}>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder={t("worship.settings.teams.select_placeholder")} /></SelectTrigger>
                  <SelectContent>{available.map((team) => <SelectItem key={team.id} value={String(team.id)}>{team.name}</SelectItem>)}</SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <Button type="submit" disabled={addTeam.isPending}>
              <Plus className="mr-1.5 size-4" />{t("worship.settings.teams.add")}
            </Button>
          </form>
        )}
        {teams.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">{t("worship.settings.teams.empty")}</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {teams.map((team) => (
              <div key={team.id} className="flex items-center justify-between gap-3 p-3">
                <div className="flex items-center gap-2.5">
                  <Users className="size-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium">{team.attributes.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("worship.settings.teams.members_count", { count: team.attributes.members.length })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{team.attributes.members.length}</Badge>
                  {canManage && (
                    <Button size="icon" variant="ghost" onClick={() => setToRemove(team)} aria-label={t("worship.common.remove")}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <AlertConfirm
        open={Boolean(toRemove)} title={t("worship.settings.teams.remove_title")} message={t("worship.settings.teams.remove_message")}
        confirmText={t("worship.common.remove")} cancelText={t("worship.common.cancel")}
        onCancel={() => setToRemove(null)}
        onConfirm={async () => { if (toRemove) await removeTeam.mutateAsync(toRemove.id); setToRemove(null); }}
      />
    </Card>
  );
}
