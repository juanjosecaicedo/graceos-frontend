"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import { LeaguesResponse } from "../../types";

/** How many members compete in each division this week. */
export function LeagueDivisionBars({ divisions }: { divisions: LeaguesResponse["meta"]["divisions"] }) {
  const { t } = useTranslation();
  const max = Math.max(1, ...divisions.map((d) => d.members));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("daily_challenges.game.leagues.by_division")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {[...divisions].reverse().map((d) => (
          <div key={d.division} className="grid grid-cols-[96px_minmax(0,1fr)_110px] items-center gap-3 text-sm">
            <span className="font-medium">{d.name}</span>
            <Progress value={(d.members / max) * 100} aria-label={d.name} />
            <span className="text-right text-muted-foreground tabular-nums">
              {t("daily_challenges.game.leagues.members", { count: d.members })}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
