"use client";

import { useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useAvailableWorshipTeams, useWorshipTeams } from "../../hooks/useWorshipSettings";
import { useWorshipSettingsMutations } from "../../hooks/useWorshipSettingsMutations";
import { WorshipTeamResource } from "../../types";

interface Props { churchId: number; canManage: boolean; }

export function WorshipTeamsCard({ churchId, canManage }: Props) {
  const { t } = useTranslation();
  const { data: teamsData } = useWorshipTeams(churchId);
  const { data: availableData } = useAvailableWorshipTeams(churchId, canManage);
  const { addTeam, removeTeam } = useWorshipSettingsMutations(churchId);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [toRemove, setToRemove] = useState<WorshipTeamResource | null>(null);
  const teams = teamsData?.data ?? [];
  const available = availableData?.data ?? [];

  const handleAdd = async () => {
    if (!selectedTeamId) return;
    await addTeam.mutateAsync(Number(selectedTeamId));
    setSelectedTeamId("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("worship.settings.teams.title")}</CardTitle>
        <CardDescription>{t("worship.settings.teams.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {canManage && (
          <div className="flex flex-wrap gap-2">
            <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
              <SelectTrigger className="flex-1 min-w-[200px]">
                <SelectValue placeholder={t("worship.settings.teams.select_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                {available.map((team) => <SelectItem key={team.id} value={String(team.id)}>{team.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button onClick={handleAdd} disabled={!selectedTeamId || addTeam.isPending}>
              <Plus className="mr-1.5 size-4" />{t("worship.settings.teams.add")}
            </Button>
          </div>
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
                    <Button size="icon" variant="ghost" onClick={() => setToRemove(team)}>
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
        open={Boolean(toRemove)}
        title={t("worship.settings.teams.remove_title")}
        message={t("worship.settings.teams.remove_message")}
        confirmText={t("worship.common.remove")}
        cancelText={t("worship.common.cancel")}
        onCancel={() => setToRemove(null)}
        onConfirm={async () => { if (toRemove) await removeTeam.mutateAsync(toRemove.id); setToRemove(null); }}
      />
    </Card>
  );
}
