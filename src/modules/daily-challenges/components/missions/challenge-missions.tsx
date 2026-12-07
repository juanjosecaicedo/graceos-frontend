"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useChallengeGameMutations } from "../../hooks/useChallengeGameMutations";
import { useChallengeMissions } from "../../hooks/useChallengeGameQueries";
import { GameKpis } from "../game/game-kpis";
import { MissionRow } from "./mission-row";

const COLUMNS = ["mission", "frequency", "target", "reward", "completion", "active"] as const;

/** The mission catalog: what members are asked to do each day and week. */
export function ChallengeMissions() {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { data, isLoading } = useChallengeMissions();
  const { updateMission } = useChallengeGameMutations();
  const canEdit = hasPermission(PERMISSIONS.DAILY_CHALLENGES.EDIT);
  const meta = data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <GameKpis
        isLoading={isLoading}
        items={[
          { label: t("daily_challenges.game.missions.kpi_completed"), value: meta?.today.completed ?? 0, hint: t("daily_challenges.game.missions.kpi_completed_hint", { total: meta?.today.given ?? 0 }) },
          { label: t("daily_challenges.game.missions.kpi_chests"), value: meta?.today.chests ?? 0 },
          { label: t("daily_challenges.game.missions.kpi_active"), value: `${meta?.active ?? 0} / ${meta?.total ?? 0}` },
        ]}
      />
      <Card className="overflow-x-auto py-0">
        <Table className="min-w-[860px]">
          <TableHeader>
            <TableRow>
              {COLUMNS.map((c) => <TableHead key={c}>{t(`daily_challenges.game.missions.columns.${c}`)}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}><td colSpan={COLUMNS.length} className="p-3"><Skeleton className="h-8 w-full" /></td></TableRow>
                ))
              : data?.data.map((mission) => (
                  <MissionRow
                    key={mission.id}
                    mission={mission}
                    canEdit={canEdit}
                    onChange={(changes) => updateMission.mutate({ id: mission.id, ...changes })}
                  />
                ))}
          </TableBody>
        </Table>
      </Card>
      <p className="text-sm text-muted-foreground">{t("daily_challenges.game.missions.footnote")}</p>
    </div>
  );
}
