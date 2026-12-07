"use client";

import { useState } from "react";
import { useTranslation } from "@/context/i18n-context";
import { useChallengeLeagues } from "../../hooks/useChallengeGameQueries";
import { GameKpis } from "../game/game-kpis";
import { LeagueDivisionBars } from "./league-division-bars";
import { LeagueGroupsTable } from "./league-groups-table";
import { LeagueWeekNav } from "./league-week-nav";

/** Weekly leagues: members per division and every group of the week. */
export function ChallengeLeagues() {
  const { t } = useTranslation();
  const [week, setWeek] = useState<string | undefined>();
  const { data, isLoading } = useChallengeLeagues(week);
  const meta = data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <LeagueWeekNav
        weekStart={meta?.week_start}
        weekEnd={meta?.week_end}
        isCurrent={meta?.is_current ?? true}
        onChange={setWeek}
      />
      <GameKpis
        isLoading={isLoading}
        items={[
          { label: t("daily_challenges.game.leagues.kpi_members"), value: meta?.members ?? 0 },
          { label: t("daily_challenges.game.leagues.kpi_groups"), value: meta?.groups ?? 0 },
          {
            label: t("daily_challenges.game.leagues.kpi_promoted"),
            value: meta?.promoted_last_week ?? 0,
            hint: t("daily_challenges.game.leagues.kpi_demoted", { count: meta?.demoted_last_week ?? 0 }),
          },
          { label: t("daily_challenges.game.leagues.kpi_average"), value: meta?.average_points ?? 0 },
        ]}
      />
      {meta && <LeagueDivisionBars divisions={meta.divisions} />}
      {data && <LeagueGroupsTable groups={data.data} />}
    </div>
  );
}
