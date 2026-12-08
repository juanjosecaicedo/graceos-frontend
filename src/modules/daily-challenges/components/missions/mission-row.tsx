"use client";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { TableCell, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { ChallengeMission, UpdateMissionData } from "../../types";
import { createMissionPatchSchema } from "../../validations/game";
import { MissionNumberInput } from "./mission-number-input";

interface Props {
  mission: ChallengeMission;
  canEdit: boolean;
  onChange: (data: UpdateMissionData) => void;
}

/** One mission of the catalog with its target, reward and switch. */
export function MissionRow({ mission, canEdit, onChange }: Props) {
  const { t } = useTranslation();
  const isHour = mission.metric === "early";

  const save = (data: UpdateMissionData) => {
    const parsed = createMissionPatchSchema(t, isHour).safeParse(data);
    if (!parsed.success) return toast.error(parsed.error.issues[0]?.message);
    onChange(parsed.data);
  };

  return (
    <TableRow className={mission.is_active ? undefined : "text-muted-foreground"}>
      <TableCell>
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">{mission.title}</span>
          <code className="text-xs text-muted-foreground">{mission.metric}</code>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline">{t(`daily_challenges.game.frequency.${mission.frequency}`)}</Badge>
      </TableCell>
      <TableCell>
        {mission.metric === "perfect_day" || mission.metric === "perfect_passage" ? "—" : canEdit ? (
          <MissionNumberInput
            value={mission.target}
            label={t(isHour ? "daily_challenges.game.missions.hour" : "daily_challenges.game.missions.target")}
            onCommit={(target) => save({ target })}
          />
        ) : isHour ? `${mission.target}:00` : mission.target}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          {canEdit ? (
            <MissionNumberInput value={mission.reward_points} label={t("daily_challenges.game.missions.reward")} onCommit={(reward_points) => save({ reward_points })} />
          ) : t("daily_challenges.game.missions.points", { points: mission.reward_points })}
          {mission.reward_freeze && <Badge variant="secondary">{t("daily_challenges.game.missions.freeze")}</Badge>}
        </div>
      </TableCell>
      <TableCell>
        {mission.completion_rate === null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <div className="flex items-center gap-2">
            <Progress value={mission.completion_rate} className="w-20" />
            <span className="tabular-nums text-sm">{mission.completion_rate}%</span>
          </div>
        )}
      </TableCell>
      <TableCell>
        <Switch
          checked={mission.is_active}
          disabled={!canEdit}
          aria-label={t("daily_challenges.game.missions.toggle", { name: mission.title })}
          onCheckedChange={(is_active) => onChange({ is_active })}
        />
      </TableCell>
    </TableRow>
  );
}
